interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string
  readonly VITE_SUPABASE_KEY: string
}

declare module 'virtual:pwa-register' {
  export function registerSW(options?: { immediate?: boolean }): (reload?: boolean) => void
}
