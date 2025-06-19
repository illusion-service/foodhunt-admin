import {
  Bricolage_Grotesque,
  Gabarito,
  Plus_Jakarta_Sans
} from "next/font/google";

export const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  display: "swap",
  weight: "variable"
});

export const gabarito = Gabarito({
  variable: "--font-gabarito",
  subsets: ["latin"],
  display: "swap",
  weight: "variable"
});

export const jk_sans = Plus_Jakarta_Sans({
  variable: "--font-jk-sans",
  subsets: ["latin"],
  display: "swap",
  weight: "variable"
});
