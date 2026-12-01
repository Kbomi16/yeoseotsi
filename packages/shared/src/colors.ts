export const colors = {
  primary: "#8A42F0",
  primaryHover: "#7328D9",
  primaryLight: "#F3E9FE",
  background: "#FFFFFF",
  foreground: "#171717",
  gray: {
    50: "#FAFAFA",
    100: "#F5F5F5",
    200: "#E5E5E5",
    300: "#D4D4D4",
    400: "#A3A3A3",
    500: "#737373",
    600: "#525252",
    700: "#404040",
    800: "#262626",
    900: "#171717",
  },
  danger: "#DC2626",
  success: "#16A34A",
} as const

export type BrandColorToken = typeof colors
