export const normalizePrivateKey = (value: string) =>
  value.trim().replace(/\\n/g, "\n")
