'use client'

import { useEffect } from 'react'

/**
 * Switches the migration map into scroll-scrub mode and, in browsers without
 * CSS scroll-driven animation, drives `--p` (0 to 1) from the scroll position.
 * Reduced motion keeps the static layout: map fully drawn, stops listed.
 */
export function ScrollScrub({ targetId }: { targetId: string }) {
  useEffect(() => {
    const root = document.getElementById(targetId)
    const track = root?.querySelector<HTMLElement>('.mm__track')
    if (!root || !track) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const cssTimelines = CSS.supports('animation-timeline: view()')
    let frame = 0
    let listening = false

    const progress = () => {
      const { top, height } = track.getBoundingClientRect()
      const pinned = height - window.innerHeight
      return pinned > 0 ? Math.min(1, Math.max(0, -top / pinned)) : 1
    }
    const paint = () => {
      frame = 0
      root.style.setProperty('--p', progress().toFixed(4))
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(paint)
    }
    const startJsScrub = () => {
      if (listening) return
      listening = true
      window.addEventListener('scroll', schedule, { passive: true })
      window.addEventListener('resize', schedule)
      paint()
    }
    const stopJsScrub = () => {
      if (!listening) return
      listening = false
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      cancelAnimationFrame(frame)
      frame = 0
      root.style.removeProperty('--p')
    }

    const apply = () => {
      if (reduced.matches) {
        stopJsScrub()
        root.removeAttribute('data-scrub')
        return
      }
      root.setAttribute('data-scrub', cssTimelines ? 'css' : 'js')
      if (!cssTimelines) startJsScrub()
    }

    apply()
    reduced.addEventListener('change', apply)
    return () => {
      reduced.removeEventListener('change', apply)
      stopJsScrub()
      root.removeAttribute('data-scrub')
    }
  }, [targetId])

  return null
}
