// Dates en heure locale : toISOString() est en UTC et donne la veille après minuit
export const localDateTime = (d = new Date()) =>
  new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16)

export const localDate = (d = new Date()) => localDateTime(d).slice(0, 10)

export const shortDate = (d: string) =>
  new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' })
