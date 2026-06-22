/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  future: {
    hoverOnlyWhenSupported: true,
  },
  theme: {
    extend: {
      // Custom breakpoints used across the Infosys room projects.
      // ipad: targets ~1180–1280px panel/tablet hardware (max-height 820px guards landscape).
      //   Required so pages copied from the Infosys projects render their `ipad:` classes.
      // NOTE: the `touchPanel` (1920x1200) breakpoint was intentionally removed — it never
      //   activates on the deployed hardware. Any leftover `touchPanel:` classes simply no-op.
      screens: {
        'sm': '640px',
        'md': '768px',
        'lg': '1024px',
        'xl': '1280px',
        '2xl': '1536px',
        'ipad': {
          'raw': '(min-width: 1180px) and (max-width: 1280px) and (max-height: 820px)'
        },
      },
      colors: {
        // Primary color scale
        primary: {
          DEFAULT: "var(--color-primary)",
          50: "var(--color-primary-50)",
          100: "var(--color-primary-100)",
          200: "var(--color-primary-200)",
          300: "var(--color-primary-300)",
          400: "var(--color-primary-400)",
          500: "var(--color-primary-500)",
          600: "var(--color-primary-600)",
          700: "var(--color-primary-700)",
          800: "var(--color-primary-800)",
          900: "var(--color-primary-900)",
          light: "var(--color-primary-light)", // 🔥 ADDED
          foreground: "var(--color-primary-foreground)",
        },
        // Danger color scale
        danger: {
          DEFAULT: "var(--color-accent)",
          50: "var(--color-danger-50)",
          100: "var(--color-danger-100)",
          200: "var(--color-danger-200)",
          300: "var(--color-danger-300)",
          400: "var(--color-danger-400)",
          500: "var(--color-danger-500)",
          600: "var(--color-danger-600)",
          700: "var(--color-danger-700)",
          800: "var(--color-danger-800)",
          900: "var(--color-danger-900)",
          foreground: "var(--color-danger-foreground)",
        },
        // Success color scale
        success: {
          DEFAULT: "var(--color-success)",
          50: "var(--color-success-50)",
          100: "var(--color-success-100)",
          200: "var(--color-success-200)",
          300: "var(--color-success-300)",
          400: "var(--color-success-400)",
          500: "var(--color-success-500)",
          600: "var(--color-success-600)",
          700: "var(--color-success-700)",
          800: "var(--color-success-800)",
          900: "var(--color-success-900)",
          foreground: "var(--color-success-foreground)",
        },
        // Warning color scale
        warning: {
          DEFAULT: "var(--color-warning)",
          50: "var(--color-warning-50)",
          100: "var(--color-warning-100)",
          200: "var(--color-warning-200)",
          300: "var(--color-warning-300)",
          400: "var(--color-warning-400)",
          500: "var(--color-warning-500)",
          600: "var(--color-warning-600)",
          700: "var(--color-warning-700)",
          800: "var(--color-warning-800)",
          900: "var(--color-warning-900)",
          foreground: "var(--color-warning-foreground)",
        },
        // Gray scale
        gray: {
          50: "var(--color-gray-50)",
          100: "var(--color-gray-100)",
          200: "var(--color-gray-200)",
          300: "var(--color-gray-300)",
          400: "var(--color-gray-400)",
          500: "var(--color-gray-500)",
          600: "var(--color-gray-600)",
          700: "var(--color-gray-700)",
          800: "var(--color-gray-800)",
          900: "var(--color-gray-900)",
        },
        // 🔥 NEW: Accent color
        accent: "var(--color-accent)",
        
        // Theme-aware semantic colors
        border: "var(--color-border)",
        background: "var(--color-bg)",
        foreground: "var(--color-text)",
        muted: {
          DEFAULT: "var(--color-bg-secondary)",
          foreground: "var(--color-text-light)",
        },
        secondary: {
          DEFAULT: "var(--color-bg-secondary)",
          foreground: "var(--color-text)",
        },
        // Semantic text colors for headings and buttons
        heading: {
          DEFAULT: "var(--color-heading)",
          foreground: "var(--color-heading-foreground)",
        },
        buttonText: {
          primary: "var(--color-button-primary-text)",
          secondary: "var(--color-button-secondary-text)",
        },
      },
      backgroundColor: {
        'theme-bg': 'var(--color-bg)',
        'theme-secondary': 'var(--color-bg-secondary)',
      },
      textColor: {
        'theme-text': 'var(--color-text)', // 🔥 ADDED
        'theme-text-light': 'var(--color-text-light)', // 🔥 ADDED
      },
      borderColor: {
        'theme-border': 'var(--color-border)', // 🔥 ADDED
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      fontSize: {
        'fluid-sm': 'clamp(0.875rem, 1.5vw, 1rem)',
        'fluid-base': 'clamp(1rem, 2vw, 1.125rem)',
        'fluid-lg': 'clamp(1.125rem, 2.5vw, 1.5rem)',
        'fluid-xl': 'clamp(1.25rem, 3vw, 1.875rem)',
      },
      spacing: {
        18: "4.5rem",
        72: "18rem",
        84: "21rem",
        96: "24rem",
        'card-padding': '1.75rem',      // 28px - New baseline for card vertical padding
        'card-padding-lg': '2.25rem',   // 36px - New baseline for touchPanel card vertical padding
      },
      boxShadow: {
        'navbar': '0 2px 8px 0 rgba(0, 0, 0, 0.12), 0 1px 3px 0 rgba(0, 0, 0, 0.08)',
        'navbar-elegant': '0 4px 12px -2px rgba(0, 0, 0, 0.15), 0 2px 6px -1px rgba(0, 0, 0, 0.1)',
        'theme': '0 4px 6px var(--color-shadow)', // 🔥 ADDED - Theme-aware shadow
      },
      animation: {
        "fade-in": "fadeIn 0.5s ease-in-out",
        "slide-up": "slideUp 0.3s ease-out",
        progress: "progress 3s ease-in-out forwards",
        // Page & modal transitions (used by pages/components copied from Infosys projects)
        "page-enter":       "pageFadeIn 0.2s ease-out both",
        "modal-fade-out":   "modalFadeOut 0.2s ease-in both",
        "modal-slide-down": "modalSlideDown 0.2s ease-in both",
        "toast-exit":       "toastExit 0.25s ease-in both",
        // OrientationGate (MC Hall version — pure CSS, no framer-motion)
        "gate-fade-in":   "gate-fade-in 0.35s ease-out both",
        "gate-reveal":    "gate-reveal 0.52s ease-out 0.16s both",
        "gate-shimmer":   "gate-shimmer 4.2s cubic-bezier(0.32,0,0.68,1) 0.8s infinite",
        "gate-rotate":    "gate-rotate 5.5s ease-in-out infinite",
        "gate-dot-pulse": "gate-dot-pulse 2.4s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { transform: "translateY(10px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        progress: {
          "0%": { strokeDasharray: "0 251.2" },
          "100%": { strokeDasharray: "251.2 251.2" },
        },
        pageFadeIn: {
          "0%":   { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        modalFadeOut: {
          "0%":   { opacity: "1" },
          "100%": { opacity: "0" },
        },
        modalSlideDown: {
          "0%":   { opacity: "1", transform: "translateY(0) scale(1)" },
          "100%": { opacity: "0", transform: "translateY(16px) scale(0.98)" },
        },
        toastExit: {
          "0%":   { opacity: "1", transform: "translateY(0)" },
          "100%": { opacity: "0", transform: "translateY(-12px)" },
        },
        "gate-fade-in": {
          from: { opacity: "0" },
          to:   { opacity: "1" },
        },
        "gate-reveal": {
          from: { opacity: "0", transform: "translateY(20px)", filter: "blur(4px)" },
          to:   { opacity: "1", transform: "translateY(0)",    filter: "blur(0px)" },
        },
        "gate-shimmer": {
          "0%":   { opacity: "0",    transform: "translateX(-100%)" },
          "15%":  { opacity: "0.75", transform: "translateX(-100%)" },
          "85%":  { opacity: "0.75", transform: "translateX(100%)"  },
          "100%": { opacity: "0",    transform: "translateX(100%)"  },
        },
        "gate-rotate": {
          "0%, 100%": { transform: "rotate(0deg)"  },
          "30%":      { transform: "rotate(90deg)" },
          "70%":      { transform: "rotate(90deg)" },
        },
        "gate-dot-pulse": {
          "0%, 100%": { opacity: "1",   transform: "scale(1)"    },
          "50%":      { opacity: "0.3", transform: "scale(0.72)" },
        },
      },
    },
  },
  plugins: [],
};
