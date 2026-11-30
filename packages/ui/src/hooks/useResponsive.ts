import { useMediaQuery } from 'react-responsive'
import { useState, useEffect } from 'react'

export const useResponsive = () => {
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  // 1. Mobile: md(768px) 미만
  const isMobile = useMediaQuery({ maxWidth: 767 })

  // 2. Tablet: md(768px) 이상 ~ lg(1024px) 미만
  const isTablet = useMediaQuery({ minWidth: 768, maxWidth: 1023 })

  // 3. PC: lg(1024px) 이상
  const isPc = useMediaQuery({ minWidth: 1024 })

  if (!isMounted) {
    return { isMobile: false, isTablet: false, isPc: false }
  }

  return { isMobile, isTablet, isPc }
}
