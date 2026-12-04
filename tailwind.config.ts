import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        accent: "#0266FF",
        success: "#137333",
        "on-success": "#FFFFFF",
        "success-container": "#E6F4EA",
        "on-success-container": "#0D5224",
        warning: "#B06000",
        "on-warning": "#FFFFFF",
        "warning-container": "#FEF7E0",
        "on-warning-container": "#7A4200",
        whatsapp: "#128C7E",
        "on-whatsapp": "#FFFFFF",
        "light-primary": "#000D25",
        "light-on-primary": "#FFFFFF",
        "light-primary-container": "#0F2342",
        "light-on-primary-container": "#D7E3FF",
        "light-secondary": "#0050CC",
        "light-on-secondary": "#FFFFFF",
        "light-secondary-container": "#0266FF",
        "light-on-secondary-container": "#F9F7FF",
        "light-tertiary": "#190900",
        "light-on-tertiary": "#FFFFFF",
        "light-tertiary-container": "#381C00",
        "light-on-tertiary-container": "#FFDCC0",
        "light-error": "#BA1A1A",
        "light-on-error": "#FFFFFF",
        "light-error-container": "#FFDAD6",
        "light-on-error-container": "#93000A",
        "light-background": "#F7F9FC",
        "light-on-background": "#191C1E",
        "light-surface": "#F7F9FC",
        "light-surface-dim": "#D8DADD",
        "light-surface-bright": "#FFFFFF",
        "light-surface-container-lowest": "#FFFFFF",
        "light-surface-container-low": "#F2F4F7",
        "light-surface-container": "#ECEEF1",
        "light-surface-container-high": "#E6E8EB",
        "light-surface-container-highest": "#E0E3E6",
        "light-on-surface": "#191C1E",
        "light-surface-variant": "#E1E2EB",
        "light-on-surface-variant": "#44474E",
        "light-outline": "#75777F",
        "light-outline-variant": "#C5C6CF",
        "light-inverse-surface": "#2D3133",
        "light-inverse-on-surface": "#EFF1F4",
        "light-inverse-primary": "#B4C7EE",
      },
      borderRadius: {
        sm: "4px",
        DEFAULT: "8px",
        md: "12px",
        lg: "16px",
        full: "9999px",
      },
      spacing: {
        "gutter-xs": "4px",
        "gutter-sm": "8px",
        "gutter-md": "16px",
        "gutter-lg": "24px",
        "gutter-xl": "32px",
        section: "48px",
        "page-margin": "24px",
      },
      fontFamily: {
        display: ["var(--font-red-hat-text)", "sans-serif"],
        headline: ["var(--font-red-hat-text)", "sans-serif"],
        title: ["var(--font-red-hat-text)", "sans-serif"],
        body: ["var(--font-radio-canada-big)", "sans-serif"],
        label: ["var(--font-radio-canada-big)", "sans-serif"],
        mono: ["var(--font-fira-code)", "monospace"],
      },
      fontSize: {
        "display-lg": [
          "44px",
          { lineHeight: "52px", letterSpacing: "-0.5px", fontWeight: "700" },
        ],
        "display-lg-mobile": [
          "28px",
          { lineHeight: "34px", letterSpacing: "-0.25px", fontWeight: "700" },
        ],
        "headline-lg": [
          "32px",
          { lineHeight: "40px", letterSpacing: "-0.25px", fontWeight: "700" },
        ],
        "headline-md": [
          "24px",
          { lineHeight: "32px", letterSpacing: "-0.15px", fontWeight: "600" },
        ],
        "headline-sm": [
          "20px",
          { lineHeight: "28px", letterSpacing: "0px", fontWeight: "600" },
        ],
        "title-lg": [
          "18px",
          { lineHeight: "24px", letterSpacing: "0px", fontWeight: "600" },
        ],
        "title-md": [
          "16px",
          { lineHeight: "22px", letterSpacing: "0px", fontWeight: "600" },
        ],
        "title-sm": [
          "14px",
          { lineHeight: "20px", letterSpacing: "0px", fontWeight: "600" },
        ],
        "body-lg": [
          "16px",
          { lineHeight: "24px", letterSpacing: "0px", fontWeight: "400" },
        ],
        "body-md": [
          "14px",
          { lineHeight: "20px", letterSpacing: "0px", fontWeight: "400" },
        ],
        "body-sm": [
          "12px",
          { lineHeight: "16px", letterSpacing: "0.1px", fontWeight: "400" },
        ],
        "label-lg": [
          "14px",
          { lineHeight: "20px", letterSpacing: "0.1px", fontWeight: "600" },
        ],
        "label-md": [
          "12px",
          { lineHeight: "16px", letterSpacing: "0.2px", fontWeight: "600" },
        ],
        "label-sm": [
          "12px",
          { lineHeight: "16px", letterSpacing: "0.3px", fontWeight: "500" },
        ],
        "mono-md": [
          "14px",
          { lineHeight: "20px", letterSpacing: "0px", fontWeight: "500" },
        ],
        "mono-sm": [
          "12px",
          { lineHeight: "16px", letterSpacing: "0px", fontWeight: "500" },
        ],
      },
      transitionDuration: {
        "state-change": "150ms",
        "surface-enter": "220ms",
        "surface-exit": "150ms",
      },
      transitionTimingFunction: {
        "state-change": "ease-out",
        "surface-enter": "cubic-bezier(0.2, 0, 0, 1)",
        "surface-exit": "cubic-bezier(0.3, 0, 1, 1)",
      },
      boxShadow: {
        card: "0 4px 16px rgba(0, 13, 37, 0.06)",
      },
    },
  },
  plugins: [],
};

export default config;
