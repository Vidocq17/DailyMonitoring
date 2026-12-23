#!/usr/bin/env python3
"""Synchronise les données Yazio vers la table Supabase `yazio_daily`.

Usage:
    python3 scripts/yazio_sync.py [--days 30]

Credentials attendus dans `.env.yazio` (à la racine du repo, gitignoré) :
    YAZIO_EMAIL=...
    YAZIO_PASSWORD=...
VITE_SUPABASE_URL lu depuis `.env`, OWNER_EMAIL / OWNER_PASSWORD (compte Supabase) depuis `.env.local`.

Aucune dépendance : stdlib uniquement. API Yazio privée (v15, non officielle,
documentée par github.com/saganos/yazio_public_api) — peut casser sans préavis.
"""

from __future__ import annotations

import argparse
import json
import sys
import urllib.error
import urllib.parse
import urllib.request
from datetime import date, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
API = "https://yzapi.yazio.com/v15"
# Identifiants client publics de l'app Yazio (reverse-engineered, saganos/yazio_public_api)
CLIENT_ID = "1_4hiybetvfksgw40o0sog4s884kwc840wwso8go4k8c04goo4c"
CLIENT_SECRET = "6rok2m65xuskgkgogw40wkkk8sw0osg84s8cggsc4woos4s8o"
PRODUCT_CACHE = ROOT / "scripts" / ".yazio_product_cache.json"


def load_env(*files: str) -> dict[str, str]:
    env: dict[str, str] = {}
    for name in files:
        p = ROOT / name
        if not p.exists():
            continue
        for line in p.read_text().splitlines():
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            k, _, v = line.partition("=")
            env[k.strip()] = v.strip().strip('"').strip("'")
    return env


def http(method: str, url: str, headers: dict | None = None, data: bytes | None = None):
    req = urllib.request.Request(url, data=data, headers=headers or {}, method=method)
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            body = resp.read()
            return resp.status, json.loads(body) if body else None
    except urllib.error.HTTPError as e:
        try:
            detail = e.read().decode(errors="replace")
        except Exception:
            detail = ""
        return e.code, {"__error__": detail} if detail else None


def yazio_login(email: str, password: str) -> str:
    body = urllib.parse.urlencode(
        {
            "client_id": CLIENT_ID,
            "client_secret": CLIENT_SECRET,
            "username": email,
            "password": password,
            "grant_type": "password",
        }
    ).encode()
    status, resp = http(
        "POST",
        f"{API}/oauth/token",
        {"Content-Type": "application/x-www-form-urlencoded"},
        body,
    )
    if status != 200 or not resp or "access_token" not in resp:
        sys.exit(f"Login Yazio échoué (HTTP {status}). Vérifie YAZIO_EMAIL / YAZIO_PASSWORD.")
    return resp["access_token"]


def yget(token: str, path: str):
    status, resp = http("GET", f"{API}{path}", {"Authorization": f"Bearer {token}"})
    return status, resp


def load_product_cache() -> dict:
    if PRODUCT_CACHE.exists():
        try:
            return json.loads(PRODUCT_CACHE.read_text())
        except json.JSONDecodeError:
            return {}
    return {}


def product_nutrients(token: str, product_id: str, cache: dict) -> dict | None:
    """Valeurs nutritionnelles PAR GRAMME d'un produit."""
    if product_id in cache:
        return cache[product_id]
    status, p = yget(token, f"/products/{product_id}")
    if status != 200 or not p:
        cache[product_id] = None
        return None
    nutrients = p.get("nutrients") or {}
    # Deux formats observés : plat {"energy.energy": x} ou imbriqué {"energy": {"energy": x}}
    def pick(flat_key: str, *nested: str):
        if flat_key in nutrients:
            return nutrients[flat_key]
        cur = nutrients
        for k in nested:
            if not isinstance(cur, dict) or k not in cur:
                return None
            cur = cur[k]
        return cur

    info = {
        "kcal": pick("energy.energy", "energy", "energy"),
        "carb": pick("nutrient.carb", "nutrient", "carb"),
        "fat": pick("nutrient.fat", "nutrient", "fat"),
        "protein": pick("nutrient.protein", "nutrient", "protein"),
    }
    cache[product_id] = info
    return info


def day_nutrition(token: str, day: str, cache: dict) -> dict:
    """Totaux kcal / macros du jour en sommant les items consommés."""
    totals = {"kcal": 0.0, "carb": 0.0, "fat": 0.0, "protein": 0.0}
    found = False
    status, items = yget(token, f"/user/consumed-items?date={day}")
    if status != 200 or items is None:
        return {}
    # La réponse peut être une liste, ou un objet {products: [], simple_products: [], recipe_portions: []}
    if isinstance(items, dict):
        flat = []
        for v in items.values():
            if isinstance(v, list):
                flat.extend(v)
        items = flat
    for item in items:
        if not isinstance(item, dict):
            continue
        amount = item.get("amount")  # grammes
        pid = item.get("product_id")
        if pid and amount:
            info = product_nutrients(token, str(pid), cache)
            if info:
                for key, col in (("kcal", "kcal"), ("carb", "carb"), ("fat", "fat"), ("protein", "protein")):
                    v = info.get(col)
                    if v is not None:
                        totals[key] += v * float(amount)
                        found = True
        # Portions de recettes : certaines réponses embarquent les nutriments directs
        nut = item.get("nutrients")
        if isinstance(nut, dict):
            for src, dst in (("energy.energy", "kcal"), ("nutrient.carb", "carb"), ("nutrient.fat", "fat"), ("nutrient.protein", "protein")):
                if src in nut:
                    totals[dst] += nut[src]
                    found = True
    if not found:
        return {}
    return {
        "kcal": round(totals["kcal"], 1),
        "glucides": round(totals["carb"], 1),
        "lipides": round(totals["fat"], 1),
        "proteines": round(totals["protein"], 1),
    }


def day_water(token: str, day: str):
    status, resp = yget(token, f"/user/water-intake?date={day}")
    if status != 200 or resp is None:
        return None
    if isinstance(resp, dict):
        return resp.get("water_intake")
    if isinstance(resp, list):
        total = sum(e.get("water_intake", 0) for e in resp if isinstance(e, dict))
        return total or None
    return None


def day_steps(token: str, day: str):
    status, resp = yget(token, f"/user/exercises?date={day}")
    if status != 200 or resp is None:
        return None
    entries = []
    if isinstance(resp, dict):
        for v in resp.values():
            if isinstance(v, list):
                entries.extend(v)
    elif isinstance(resp, list):
        entries = resp
    steps = sum(e.get("steps") or 0 for e in entries if isinstance(e, dict))
    return steps or None


def day_weight(token: str, day: str):
    status, resp = yget(token, f"/user/bodyvalues/weight/last?date={day}")
    if status != 200 or not isinstance(resp, dict):
        return None
    # `last` renvoie la dernière pesée <= date : ne garder que si c'est le jour même
    if str(resp.get("date", ""))[:10] == day:
        v = resp.get("value")
        return round(v, 2) if isinstance(v, (int, float)) else v
    return None


# ponytail: jeûne non documenté dans l'API — on sonde quelques endpoints candidats une
# seule fois ; si aucun ne répond, jeune_heures reste null (capture trafic app si besoin).
FASTING_CANDIDATES = [
    "/user/fasting-countdown?date={d}",
    "/user/fasting?date={d}",
    "/user/fasting/periods?date={d}",
    "/user/active-fasting",
]
_fasting_path: str | None | bool = False  # False = pas encore sondé


def day_fasting(token: str, day: str):
    global _fasting_path
    if _fasting_path is False:
        _fasting_path = None
        for cand in FASTING_CANDIDATES:
            status, _ = yget(token, cand.format(d=day))
            if status == 200:
                _fasting_path = cand
                print(f"  endpoint jeûne trouvé : {cand}")
                break
        if _fasting_path is None:
            print("  jeûne : aucun endpoint API trouvé, colonne laissée vide")
    if not _fasting_path:
        return None
    status, resp = yget(token, _fasting_path.format(d=day))
    if status != 200 or resp is None:
        return None
    # Format inconnu a priori : cherche des périodes start/end et somme les heures du jour
    periods = resp if isinstance(resp, list) else resp.get("periods", []) if isinstance(resp, dict) else []
    total_h = 0.0
    for p in periods:
        if not isinstance(p, dict):
            continue
        start, end = p.get("start"), p.get("end")
        if start and end and str(start)[:10] == day:
            try:
                from datetime import datetime

                fmt = "%Y-%m-%dT%H:%M:%S"
                total_h += (datetime.fromisoformat(str(end)) - datetime.fromisoformat(str(start))).total_seconds() / 3600
            except ValueError:
                pass
    return round(total_h, 1) or None


COLUMNS = ["kcal", "glucides", "lipides", "proteines", "eau_ml", "pas", "poids", "jeune_heures"]


def supabase_login(url: str, key: str, email: str, password: str) -> str:
    status, resp = http(
        "POST",
        f"{url}/auth/v1/token?grant_type=password",
        {"apikey": key, "Content-Type": "application/json"},
        json.dumps({"email": email, "password": password}).encode(),
    )
    if status != 200 or not resp or "access_token" not in resp:
        sys.exit(f"Connexion Supabase échouée (HTTP {status}). Vérifie OWNER_EMAIL / OWNER_PASSWORD.")
    return resp["access_token"]


def supabase_upsert(url: str, key: str, token: str, rows: list[dict]):
    # PostgREST exige les mêmes clés sur toutes les lignes d'un insert groupé
    rows = [{"date": r["date"], **{c: r.get(c) for c in COLUMNS}} for r in rows]
    body = json.dumps(rows).encode()
    status, resp = http(
        "POST",
        f"{url}/rest/v1/yazio_daily?on_conflict=date",
        {
            "apikey": key,
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json",
            "Prefer": "resolution=merge-duplicates",
        },
        body,
    )
    if status not in (200, 201, 204):
        detail = (resp or {}).get("__error__", "") if isinstance(resp, dict) else ""
        sys.exit(f"Upsert Supabase échoué (HTTP {status}). {detail}")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--days", type=int, default=30, help="Nombre de jours à synchroniser (défaut 30)")
    args = parser.parse_args()

    env = load_env(".env", ".env.local", ".env.yazio")
    email, password = env.get("YAZIO_EMAIL"), env.get("YAZIO_PASSWORD")
    sb_url, sb_key = env.get("VITE_SUPABASE_URL"), env.get("VITE_SUPABASE_KEY")
    owner_email, owner_password = env.get("OWNER_EMAIL"), env.get("OWNER_PASSWORD")
    if not email or not password:
        sys.exit("YAZIO_EMAIL / YAZIO_PASSWORD manquants (crée .env.yazio à la racine).")
    if not sb_url or not sb_key:
        sys.exit("VITE_SUPABASE_URL / VITE_SUPABASE_KEY manquants dans .env.")
    if not owner_email or not owner_password:
        sys.exit("OWNER_EMAIL / OWNER_PASSWORD manquants dans .env.local.")

    token = yazio_login(email, password)
    print("Connecté à Yazio.")
    cache = load_product_cache()

    rows = []
    today = date.today()
    for i in range(args.days):
        d = (today - timedelta(days=i)).isoformat()
        row: dict = {"date": d}
        row.update(day_nutrition(token, d, cache))
        water = day_water(token, d)
        if water is not None:
            row["eau_ml"] = water
        steps = day_steps(token, d)
        if steps is not None:
            row["pas"] = steps
        weight = day_weight(token, d)
        if weight is not None:
            row["poids"] = weight
        fasting = day_fasting(token, d)
        if fasting is not None:
            row["jeune_heures"] = fasting
        if len(row) > 1:
            rows.append(row)
            print(f"{d}: " + ", ".join(f"{k}={v}" for k, v in row.items() if k != "date"))
        else:
            print(f"{d}: aucune donnée")

    PRODUCT_CACHE.write_text(json.dumps(cache))
    if rows:
        sb_token = supabase_login(sb_url, sb_key, owner_email, owner_password)
        supabase_upsert(sb_url, sb_key, sb_token, rows)
        print(f"\n{len(rows)} jour(s) synchronisé(s) dans yazio_daily.")
    else:
        print("\nRien à synchroniser.")


if __name__ == "__main__":
    main()
