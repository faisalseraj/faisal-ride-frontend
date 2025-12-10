import { createSystem, defaultConfig, defineConfig } from "@chakra-ui/react";

const config = defineConfig({
  theme: {
    tokens: {
      colors: {
        // Primary brand colors
        primary: {
          50: { value: "#eff6ff" },
          100: { value: "#dbeafe" },
          200: { value: "#bfdbfe" },
          300: { value: "#93c5fd" },
          400: { value: "#60a5fa" },
          500: { value: "#3b82f6" },
          600: { value: "#2563eb" },
          700: { value: "#1d4ed8" },
          800: { value: "#1e40af" },
          900: { value: "#1e3a8a" },
          950: { value: "#172554" },
        },
        
        // Secondary colors
        secondary: {
          50: { value: "#f8fafc" },
          100: { value: "#f1f5f9" },
          200: { value: "#e2e8f0" },
          300: { value: "#cbd5e1" },
          400: { value: "#94a3b8" },
          500: { value: "#64748b" },
          600: { value: "#475569" },
          700: { value: "#334155" },
          800: { value: "#1e293b" },
          900: { value: "#0f172a" },
          950: { value: "#020617" },
        },

        // Success colors
        success: {
          50: { value: "#f0fdf4" },
          100: { value: "#dcfce7" },
          200: { value: "#bbf7d0" },
          300: { value: "#86efac" },
          400: { value: "#4ade80" },
          500: { value: "#22c55e" },
          600: { value: "#16a34a" },
          700: { value: "#15803d" },
          800: { value: "#166534" },
          900: { value: "#14532d" },
          950: { value: "#052e16" },
        },

        // Warning colors
        warning: {
          50: { value: "#fffbeb" },
          100: { value: "#fef3c7" },
          200: { value: "#fde68a" },
          300: { value: "#fcd34d" },
          400: { value: "#fbbf24" },
          500: { value: "#f59e0b" },
          600: { value: "#d97706" },
          700: { value: "#b45309" },
          800: { value: "#92400e" },
          900: { value: "#78350f" },
          950: { value: "#451a03" },
        },

        // Error colors
        error: {
          50: { value: "#fef2f2" },
          100: { value: "#fee2e2" },
          200: { value: "#fecaca" },
          300: { value: "#fca5a5" },
          400: { value: "#f87171" },
          500: { value: "#ef4444" },
          600: { value: "#dc2626" },
          700: { value: "#b91c1c" },
          800: { value: "#991b1b" },
          900: { value: "#7f1d1d" },
          950: { value: "#450a0a" },
        },

        // Info colors
        info: {
          50: { value: "#f0f9ff" },
          100: { value: "#e0f2fe" },
          200: { value: "#bae6fd" },
          300: { value: "#7dd3fc" },
          400: { value: "#38bdf8" },
          500: { value: "#0ea5e9" },
          600: { value: "#0284c7" },
          700: { value: "#0369a1" },
          800: { value: "#075985" },
          900: { value: "#0c4a6e" },
          950: { value: "#082f49" },
        },

        // Override default gray scale for better dark mode support
        gray: {
          50: { value: "#f9fafb" },
          100: { value: "#f3f4f6" },
          200: { value: "#e5e7eb" },
          300: { value: "#d1d5db" },
          400: { value: "#9ca3af" },
          500: { value: "#6b7280" },
          600: { value: "#4b5563" },
          700: { value: "#374151" },
          800: { value: "#1f2937" },
          900: { value: "#111827" },
          950: { value: "#030712" },
        },
      },
    },
    semanticTokens: {
      colors: {
        // Background colors
        bg: {
          default: { 
            value: { 
              base: "{colors.white}", 
              _dark: "{colors.gray.900}" 
            } 
          },
          subtle: { 
            value: { 
              base: "{colors.gray.50}", 
              _dark: "{colors.gray.800}" 
            } 
          },
          muted: { 
            value: { 
              base: "{colors.gray.100}", 
              _dark: "{colors.gray.700}" 
            } 
          },
          emphasized: { 
            value: { 
              base: "{colors.gray.200}", 
              _dark: "{colors.gray.600}" 
            } 
          },
        },

        // Text colors
        fg: {
          default: { 
            value: { 
              base: "{colors.gray.900}", 
              _dark: "{colors.gray.100}" 
            } 
          },
          muted: { 
            value: { 
              base: "{colors.gray.600}", 
              _dark: "{colors.gray.400}" 
            } 
          },
          subtle: { 
            value: { 
              base: "{colors.gray.500}", 
              _dark: "{colors.gray.500}" 
            } 
          },
          disabled: { 
            value: { 
              base: "{colors.gray.400}", 
              _dark: "{colors.gray.600}" 
            } 
          },
        },

        // Border colors
        border: {
          default: { 
            value: { 
              base: "{colors.gray.200}", 
              _dark: "{colors.gray.700}" 
            } 
          },
          emphasized: { 
            value: { 
              base: "{colors.gray.300}", 
              _dark: "{colors.gray.600}" 
            } 
          },
          subtle: { 
            value: { 
              base: "{colors.gray.100}", 
              _dark: "{colors.gray.800}" 
            } 
          },
        },

        // Card colors
        card: {
          bg: { 
            value: { 
              base: "{colors.white}", 
              _dark: "{colors.gray.800}" 
            } 
          },
          border: { 
            value: { 
              base: "{colors.gray.200}", 
              _dark: "{colors.gray.700}" 
            } 
          },
          shadow: { 
            value: { 
              base: "rgba(0, 0, 0, 0.1)", 
              _dark: "rgba(0, 0, 0, 0.3)" 
            } 
          },
        },

        // Status colors
        success: { 
          value: { 
            base: "{colors.success.500}", 
            _dark: "{colors.success.400}" 
          } 
        },
        warning: { 
          value: { 
            base: "{colors.warning.500}", 
            _dark: "{colors.warning.400}" 
          } 
        },
        error: { 
          value: { 
            base: "{colors.error.500}", 
            _dark: "{colors.error.400}" 
          } 
        },
        info: { 
          value: { 
            base: "{colors.info.500}", 
            _dark: "{colors.info.400}" 
          } 
        },

        // Interactive colors
        accent: { 
          value: { 
            base: "{colors.primary.500}", 
            _dark: "{colors.primary.400}" 
          } 
        },
        accentHover: { 
          value: { 
            base: "{colors.primary.600}", 
            _dark: "{colors.primary.300}" 
          } 
        },
        accentPressed: { 
          value: { 
            base: "{colors.primary.700}", 
            _dark: "{colors.primary.200}" 
          } 
        },

        // Input colors
        input: {
          bg: { 
            value: { 
              base: "{colors.white}", 
              _dark: "{colors.gray.700}" 
            } 
          },
          border: { 
            value: { 
              base: "{colors.gray.300}", 
              _dark: "{colors.gray.600}" 
            } 
          },
          borderFocus: { 
            value: { 
              base: "{colors.primary.500}", 
              _dark: "{colors.primary.400}" 
            } 
          },
          placeholder: { 
            value: { 
              base: "{colors.gray.500}", 
              _dark: "{colors.gray.400}" 
            } 
          },
        },

        // Button colors
        button: {
          primary: {
            bg: { 
              value: { 
                base: "{colors.primary.500}", 
                _dark: "{colors.primary.600}" 
              } 
            },
            color: { 
              value: { 
                base: "{colors.white}", 
                _dark: "{colors.white}" 
              } 
            },
            hover: { 
              value: { 
                base: "{colors.primary.600}", 
                _dark: "{colors.primary.500}" 
              } 
            },
            active: { 
              value: { 
                base: "{colors.primary.700}", 
                _dark: "{colors.primary.400}" 
              } 
            },
          },
          secondary: {
            bg: { 
              value: { 
                base: "{colors.gray.100}", 
                _dark: "{colors.gray.700}" 
              } 
            },
            color: { 
              value: { 
                base: "{colors.gray.900}", 
                _dark: "{colors.gray.100}" 
              } 
            },
            hover: { 
              value: { 
                base: "{colors.gray.200}", 
                _dark: "{colors.gray.600}" 
              } 
            },
            active: { 
              value: { 
                base: "{colors.gray.300}", 
                _dark: "{colors.gray.500}" 
              } 
            },
          },
          ghost: {
            bg: { 
              value: { 
                base: "transparent", 
                _dark: "transparent" 
              } 
            },
            color: { 
              value: { 
                base: "{colors.gray.700}", 
                _dark: "{colors.gray.300}" 
              } 
            },
            hover: { 
              value: { 
                base: "{colors.gray.100}", 
                _dark: "{colors.gray.700}" 
              } 
            },
            active: { 
              value: { 
                base: "{colors.gray.200}", 
                _dark: "{colors.gray.600}" 
              } 
            },
          },
        },
      },
    },
  },
});

export default createSystem(defaultConfig, config);
