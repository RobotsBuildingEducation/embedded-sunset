import { extendTheme } from "@chakra-ui/react";

const config = {
  initialColorMode: "light",
  useSystemColorMode: false,
};

export const APP_SQUIRCLE_SHAPE = "superellipse(2)";

export const appTheme = extendTheme({
  config,
  colors: {
    midnight: {
      50: "#eef4ff",
      100: "#d7e3ff",
      200: "#adc4ff",
      300: "#7c9bff",
      400: "#5878f6",
      500: "#3d59d0",
      600: "#2f45a4",
      700: "#24357d",
      800: "#1a2658",
      900: "#101836",
      950: "#050815",
    },
  },
  semanticTokens: {
    colors: {
      appBg: {
        default: "#F8F5F0",
        _dark: "#050815",
      },
      appBgMuted: {
        default: "#FBF8F5",
        _dark: "#091022",
      },
      appSurface: {
        default: "#FFFFFF",
        _dark: "#0C1528",
      },
      appSurfaceElevated: {
        default: "rgba(255,255,255,0.94)",
        _dark: "rgba(12,21,40,0.92)",
      },
      appSurfaceMuted: {
        default: "#F2EDE6",
        _dark: "#111C33",
      },
      appSurfaceGlass: {
        default: "rgba(255,255,255,0.72)",
        _dark: "rgba(16,25,46,0.72)",
      },
      appSurfaceInset: {
        default: "#ECE7DF",
        _dark: "#15213A",
      },
      appSurfaceStrong: {
        default: "#E9E2D8",
        _dark: "#1B2945",
      },
      appBorder: {
        default: "rgba(104,85,64,0.15)",
        _dark: "rgba(148,163,184,0.18)",
      },
      appBorderStrong: {
        default: "rgba(104,85,64,0.26)",
        _dark: "rgba(148,163,184,0.30)",
      },
      appText: {
        default: "#201B16",
        _dark: "#ECF2FF",
      },
      appTextMuted: {
        default: "#5E564C",
        _dark: "#A9B8D7",
      },
      appTextSubtle: {
        default: "#7B7166",
        _dark: "#7887A7",
      },
      appCodeBg: {
        default: "#F4F2F0",
        _dark: "#111B30",
      },
      appCodeInlineBg: {
        default: "#EDE7E0",
        _dark: "#18233D",
      },
      appCodeColor: {
        default: "#14110E",
        _dark: "#F5F7FF",
      },
      appOverlay: {
        default: "rgba(255,255,255,0.78)",
        _dark: "rgba(3,8,20,0.74)",
      },
      appToastBg: {
        default: "#FEEBC8",
        _dark: "#172744",
      },
      appToastColor: {
        default: "#1B1409",
        _dark: "#EEF4FF",
      },
      appAccentSoft: {
        default: "pink.50",
        _dark: "rgba(255,255,255,0.08)",
      },
      appAccentMuted: {
        default: "pink.100",
        _dark: "rgba(255,255,255,0.12)",
      },
      appAccentStrong: {
        default: "pink.300",
        _dark: "pink.400",
      },
      appSuccessSubtle: {
        default: "#F0FFF4",
        _dark: "rgba(52,211,153,0.15)",
      },
      appErrorSubtle: {
        default: "#FFF5F5",
        _dark: "rgba(248,113,113,0.16)",
      },
      appWarningSubtle: {
        default: "#FFFAF0",
        _dark: "rgba(251,191,36,0.16)",
      },
      appInfoSubtle: {
        default: "#EBF8FF",
        _dark: "rgba(96,165,250,0.16)",
      },
      appScrollThumb: {
        default: "#D8D2CA",
        _dark: "#223250",
      },
      appScrollTrack: {
        default: "#ECE7DF",
        _dark: "#0B1221",
      },
      appHeroBackdrop: {
        default: "rgba(255,255,255,0.68)",
        _dark: "rgba(8,12,24,0.5)",
      },
    },
  },
  components: {
    Modal: {
      baseStyle: {
        overlay: {
          bg: "appOverlay",
          backdropFilter: "blur(8px)",
        },
        dialog: {
          bg: "appSurfaceElevated",
          color: "appText",
          borderWidth: "1px",
          borderColor: "appBorder",
          boxShadow: "2xl",
          backdropFilter: "blur(18px)",
        },
        header: {
          color: "appText",
        },
        body: {
          color: "appText",
        },
        closeButton: {
          color: "appTextMuted",
          _hover: {
            bg: "appSurfaceMuted",
          },
        },
        footer: {
          bg: "transparent",
        },
      },
    },
    Drawer: {
      baseStyle: {
        overlay: {
          bg: "appOverlay",
          backdropFilter: "blur(8px)",
        },
        dialog: {
          bg: "appSurfaceElevated",
          color: "appText",
          borderColor: "appBorder",
        },
        header: {
          color: "appText",
        },
        body: {
          color: "appText",
        },
        closeButton: {
          color: "appTextMuted",
          _hover: {
            bg: "appSurfaceMuted",
          },
        },
      },
    },
    Menu: {
      baseStyle: {
        list: {
          bg: "appSurfaceElevated",
          borderColor: "appBorder",
          boxShadow: "xl",
          py: 2,
          backdropFilter: "blur(18px)",
        },
        item: {
          bg: "transparent",
          color: "appText",
          _hover: {
            bg: "appSurfaceMuted",
          },
          _focus: {
            bg: "appSurfaceMuted",
          },
        },
        divider: {
          borderColor: "appBorder",
        },
      },
    },
    Popover: {
      baseStyle: {
        content: {
          bg: "appSurfaceElevated",
          color: "appText",
          borderColor: "appBorder",
          boxShadow: "xl",
          backdropFilter: "blur(18px)",
        },
        header: {
          borderBottomColor: "appBorder",
        },
        body: {
          color: "appText",
        },
        closeButton: {
          color: "appTextMuted",
          _hover: {
            bg: "appSurfaceMuted",
          },
        },
        arrow: {
          bg: "appSurfaceElevated",
        },
      },
    },
    Input: {
      variants: {
        outline: {
          field: {
            bg: "appSurface",
            borderColor: "appBorder",
            color: "appText",
            _placeholder: {
              color: "appTextSubtle",
            },
            _hover: {
              borderColor: "appBorderStrong",
            },
            _focusVisible: {
              bg: "appSurfaceElevated",
              borderColor: "pink.400",
              boxShadow: "0 0 0 1px var(--chakra-colors-pink-400)",
            },
          },
        },
      },
    },
    Textarea: {
      variants: {
        outline: {
          bg: "appSurface",
          borderColor: "appBorder",
          color: "appText",
          _placeholder: {
            color: "appTextSubtle",
          },
          _hover: {
            borderColor: "appBorderStrong",
          },
          _focusVisible: {
            bg: "appSurfaceElevated",
            borderColor: "pink.400",
            boxShadow: "0 0 0 1px var(--chakra-colors-pink-400)",
          },
        },
      },
    },
    Select: {
      variants: {
        outline: {
          field: {
            bg: "appSurface",
            borderColor: "appBorder",
            color: "appText",
            _placeholder: {
              color: "appTextSubtle",
            },
            _hover: {
              borderColor: "appBorderStrong",
            },
            _focusVisible: {
              bg: "appSurfaceElevated",
              borderColor: "pink.400",
              boxShadow: "0 0 0 1px var(--chakra-colors-pink-400)",
            },
          },
          icon: {
            color: "appTextMuted",
          },
        },
      },
    },
    Accordion: {
      baseStyle: {
        button: {
          _hover: {
            bg: "appSurfaceMuted",
          },
        },
        panel: {
          color: "appText",
        },
      },
    },
  },
  styles: {
    global: {
      "html, body, #root": {
        minHeight: "100%",
      },
      body: {
        background: "appBg",
        color: "appText",
        transitionProperty: "background-color, color, border-color, box-shadow",
        transitionDuration: "220ms",
      },
      "*::placeholder": {
        color: "var(--chakra-colors-appTextSubtle)",
      },
      "::selection": {
        background: "rgba(237, 100, 166, 0.28)",
      },
    },
  },
});
