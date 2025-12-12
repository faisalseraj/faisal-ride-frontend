"use client"

import { ClientOnly, IconButton, Skeleton, Span } from "@chakra-ui/react"
import type { IconButtonProps, SpanProps } from "@chakra-ui/react"
import { Moon, Sun } from "lucide-react"
import React, { useLayoutEffect, useState } from "react"
import { ThemeProvider, useTheme } from "next-themes"

import type { ThemeProviderProps } from "next-themes"

export interface ColorModeProviderProps extends ThemeProviderProps {}

export function ColorModeProvider(props: ColorModeProviderProps) {
  return (
    <ThemeProvider attribute="class" disableTransitionOnChange {...props} />
  )
}

export type ColorMode = "light" | "dark"

export interface UseColorModeReturn {
  colorMode: ColorMode
  setColorMode: (colorMode: ColorMode) => void
  toggleColorMode: () => void
  mounted: boolean
}

export const useColorMode = (): UseColorModeReturn => {
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  
  // useLayoutEffect runs synchronously after DOM mutations but before paint
  // This ensures we get the correct theme before the browser paints
  useLayoutEffect(() => {
    setMounted(true)
  }, [])
  
  const toggleColorMode = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark")
  }
  
  return {
    colorMode: mounted ? (resolvedTheme as ColorMode) : "light",
    setColorMode: setTheme,
    toggleColorMode,
    mounted,
  }
}

export const useColorModeValue = <T, U>(light: T, dark: U): T | U => {
  const { colorMode, mounted } = useColorMode()
  
  // Before mounting, return light as default to prevent flash
  // This matches the default theme assumption
  if (!mounted) return dark
  
  return colorMode === "dark" ? dark : light
}

export const ColorModeIcon = () => {
  const { colorMode } = useColorMode()
  return colorMode === "dark" ? <Moon /> : <Sun />
}

interface ColorModeButtonProps extends Omit<IconButtonProps, "aria-label"> {}

export const ColorModeButton = React.forwardRef<
  HTMLButtonElement,
  ColorModeButtonProps
>(function ColorModeButton(props, ref) {
  const { toggleColorMode } = useColorMode()
  return (
    <ClientOnly fallback={<Skeleton boxSize="8" />}>
      <IconButton
        onClick={toggleColorMode}
        variant="ghost"
        aria-label="Toggle color mode"
        size="sm"
        ref={ref}
        {...props}
        css={{
          _icon: {
            width: "5",
            height: "5",
          },
        }}
      >
        <ColorModeIcon />
      </IconButton>
    </ClientOnly>
  )
})

export const LightMode = React.forwardRef<HTMLSpanElement, SpanProps>(
  function LightMode(props, ref) {
    return (
      <Span
        color="fg"
        display="contents"
        className="chakra-theme light"
        colorPalette="gray"
        colorScheme="light"
        ref={ref}
        {...props}
      />
    )
  },
)

export const DarkMode = React.forwardRef<HTMLSpanElement, SpanProps>(
  function DarkMode(props, ref) {
    return (
      <Span
        color="fg"
        display="contents"
        className="chakra-theme dark"
        colorPalette="gray"
        colorScheme="dark"
        ref={ref}
        {...props}
      />
    )
  },
)
