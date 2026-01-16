/* eslint-disable @typescript-eslint/no-require-imports */
import type { Config } from "tailwindcss";
import { heroui } from "@heroui/react";

export default {
	darkMode: ["class"],
	content: [
		"./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
		"./src/components/**/*.{js,ts,jsx,tsx,mdx}",
		"./src/app/**/*.{js,ts,jsx,tsx,mdx}",
		"./node_modules/@heroui/react/node_modules/@heroui/theme/dist/**/*.{js,ts,jsx,tsx}"
	],
	theme: {
		extend: {
			fontFamily: {
				bricolage: [
					'var(--font-bricolage)',
					'serif'
				],
				jk_sans: [
					'var(--font-jk-sans)',
					'serif'
				],
				gabarito: [
					'var(--font-gabarito)',
					'serif'
				]
			},
			colors: {
				primary: '#FF7916',
				'accent-light': '#F0F2F5',
				'body-text': '#111827',
				'subtitle-text': '#6B7280',
				'label-text': '#333333',
				'placeholder-text': '#8A8A8A',
				'gray-text': '#777777',
				'white-bg': '#FFFFFF',
				'gray-bg': '#F0F2F5',
				'gray-border': '#ECECEC',
				success: '#28A745',
				error: '#FC353A',
				warning: '#FFC107',
				info: '#17A2B8',
				neutral: '#E0E0E0',
				disabled: '#9E9E9E',
				'app-blue': '#007AFF',
				'app-green': '#34c759',
				'app-yellow': '#F5B100',
				'unactive-tab': '#9CA3AF',
				background: 'hsl(var(--background))',
				foreground: 'hsl(var(--foreground))',
				card: {
					DEFAULT: 'hsl(var(--card))',
					foreground: 'hsl(var(--card-foreground))'
				},
				popover: {
					DEFAULT: 'hsl(var(--popover))',
					foreground: 'hsl(var(--popover-foreground))'
				},
				secondary: {
					DEFAULT: 'hsl(var(--secondary))',
					foreground: 'hsl(var(--secondary-foreground))'
				},
				muted: {
					DEFAULT: 'hsl(var(--muted))',
					foreground: 'hsl(var(--muted-foreground))'
				},
				accent: {
					DEFAULT: 'hsl(var(--accent))',
					foreground: 'hsl(var(--accent-foreground))'
				},
				destructive: {
					DEFAULT: 'hsl(var(--destructive))',
					foreground: 'hsl(var(--destructive-foreground))'
				},
				border: 'hsl(var(--border))',
				input: 'hsl(var(--input))',
				ring: 'hsl(var(--ring))',
				chart: {
					'1': 'hsl(var(--chart-1))',
					'2': 'hsl(var(--chart-2))',
					'3': 'hsl(var(--chart-3))',
					'4': 'hsl(var(--chart-4))',
					'5': 'hsl(var(--chart-5))'
				}
			},
			borderRadius: {
				lg: 'var(--radius)',
				md: 'calc(var(--radius) - 2px)',
				sm: 'calc(var(--radius) - 4px)'
			},
			animation: {
				ripple: 'ripple var(--duration,2s) ease calc(var(--i, 0)*.2s) infinite'
			},
			keyframes: {
				ripple: {
					'0%, 100%': {
						transform: 'translate(-50%, -50%) scale(1)'
					},
					'50%': {
						transform: 'translate(-50%, -50%) scale(0.9)'
					}
				}
			}
		}
	},
	plugins: [require("tailwindcss-animate"), heroui()]
} satisfies Config;
