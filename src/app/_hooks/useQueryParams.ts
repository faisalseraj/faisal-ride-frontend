"use client"

import { usePathname, useRouter, useSearchParams } from "next/navigation"

import { useCallback } from "react"

/**
 * A hook for easily updating search parameters in the URL
 * @returns Object with functions to update, remove, and reset search parameters
 */
export function useSearchParamsUpdate() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  /**
   * Set a search parameter in the URL
   * @param name Parameter name
   * @param value Parameter value
   */
  const setParam = useCallback(
    (name: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString())
      params.set(name, value)
      router.push(`${pathname}?${params.toString()}`)
    },
    [searchParams, pathname, router],
  )

  /**
   * Set multiple search parameters at once
   * @param paramsObject Object with parameter names as keys and values
   */
  const setParams = useCallback(
    (paramsObject: Record<string, string>) => {
      const params = new URLSearchParams(searchParams.toString())

      Object.entries(paramsObject).forEach(([name, value]) => {
        params.set(name, value)
      })

      router.push(`${pathname}?${params.toString()}`)
    },
    [searchParams, pathname, router],
  )

  /**
   * Remove a search parameter from the URL
   * @param name Parameter name to remove
   */
  const removeParam = useCallback(
    (name: string) => {
      const params = new URLSearchParams(searchParams.toString())
      params.delete(name)

      // If there are no params left, remove the question mark
      const queryString = params.toString() ? `?${params.toString()}` : ""
      router.push(`${pathname}${queryString}`)
    },
    [searchParams, pathname, router],
  )

  /**
   * Clear all search parameters
   */
  const clearParams = useCallback(() => {
    router.push(pathname)
  }, [pathname, router])

  /**
   * Remove all previous and add a single param with key value
   * @param name Parameter name
   * @param value Parameter value
   */
  const replaceParam = useCallback(
    (name: string, value: string) => {
      const params = new URLSearchParams()
      params.set(name, value)
      router.push(`${pathname}?${params.toString()}`)
    },
    [pathname, router],
  )

  /**
   * Get the current value of a search parameter
   * @param name Parameter name
   * @returns The parameter value or null if not present
   */
  const getParam = useCallback(
    (name: string) => {
      return searchParams.get(name)
    },
    [searchParams],
  )

  return {
    setParam,
    setParams,
    removeParam,
    clearParams,
    replaceParam,
    getParam,
    searchParams,
  }
}

