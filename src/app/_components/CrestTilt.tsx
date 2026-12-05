'use client'

import Image from 'next/image'
import { useEffect, useRef } from 'react'
import './crest-tilt.css'

const MAX_TILT_DEGREES = 12
const ORIENTATION_RANGE_DEGREES = 30
const SETTLE_MS = 90

type Mode = 'off' | 'pointer' | 'orientation' | 'idle'

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

/** Crest that tilts toward the pointer (or phone tilt) with a soft light that follows. */
export function CrestTilt() {
  const rootRef = useRef<HTMLDivElement>(null)
  const tiltRef = useRef<HTMLDivElement>(null)
  const lightRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const root = rootRef.current
    const tilt = tiltRef.current
    const light = lightRef.current
    if (!root || !tilt || !light) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)')

    // Normalised target, -1 to 1 on each axis, and the eased current value.
    const target = { x: 0, y: 0, lx: 0, ly: 0, glow: 0 }
    const current = { x: 0, y: 0, lx: 0, ly: 0, glow: 0 }
    let frame = 0
    let lastTime = 0
    let pointer: { x: number; y: number } | null = null
    let cleanup: () => void = () => {}

    const render = () => {
      tilt.style.transform = `perspective(900px) rotateX(${(-current.y * MAX_TILT_DEGREES).toFixed(2)}deg) rotateY(${(current.x * MAX_TILT_DEGREES).toFixed(2)}deg)`
      light.style.transform = `translate3d(${(current.lx * 60).toFixed(1)}%, ${(current.ly * 60).toFixed(1)}%, 0)`
      light.style.opacity = current.glow.toFixed(3)
    }

    const tick = (time: number) => {
      frame = 0
      if (pointer) {
        // One layout read per frame, before any writes.
        const rect = root.getBoundingClientRect()
        const cx = rect.left + rect.width / 2
        const cy = rect.top + rect.height / 2
        target.x = clamp((pointer.x - cx) / (window.innerWidth * 0.35), -1, 1)
        target.y = clamp((pointer.y - cy) / (window.innerHeight * 0.35), -1, 1)
        target.lx = clamp((pointer.x - cx) / rect.width, -1, 1)
        target.ly = clamp((pointer.y - cy) / rect.height, -1, 1)
        target.glow = 0.8
      }
      const dt = lastTime ? Math.min(time - lastTime, 64) : 16
      lastTime = time
      const ease = 1 - Math.exp(-dt / SETTLE_MS)
      let moving = false
      for (const key of ['x', 'y', 'lx', 'ly', 'glow'] as const) {
        const delta = target[key] - current[key]
        if (Math.abs(delta) > 0.002) {
          current[key] += delta * ease
          moving = true
        } else {
          current[key] = target[key]
        }
      }
      render()
      if (moving) {
        frame = requestAnimationFrame(tick)
      } else {
        lastTime = 0
      }
    }

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(tick)
    }

    const flatten = () => {
      pointer = null
      Object.assign(target, { x: 0, y: 0, lx: 0, ly: 0, glow: 0 })
      schedule()
    }

    const startPointer = () => {
      const onMove = (event: PointerEvent) => {
        if (event.pointerType === 'touch') return
        pointer = { x: event.clientX, y: event.clientY }
        schedule()
      }
      window.addEventListener('pointermove', onMove, { passive: true })
      document.documentElement.addEventListener('pointerleave', flatten)
      window.addEventListener('blur', flatten)
      return () => {
        window.removeEventListener('pointermove', onMove)
        document.documentElement.removeEventListener('pointerleave', flatten)
        window.removeEventListener('blur', flatten)
      }
    }

    const startOrientation = () => {
      let base: { beta: number; gamma: number } | null = null
      let received = false
      const onOrientation = (event: DeviceOrientationEvent) => {
        if (event.beta == null || event.gamma == null) return
        received = true
        root.dataset.mode = 'orientation'
        base ??= { beta: event.beta, gamma: event.gamma }
        const x = clamp((event.gamma - base.gamma) / ORIENTATION_RANGE_DEGREES, -1, 1)
        const y = clamp((event.beta - base.beta) / ORIENTATION_RANGE_DEGREES, -1, 1)
        target.x = x
        target.y = y
        target.lx = x
        target.ly = y
        target.glow = 0.7
        schedule()
      }
      window.addEventListener('deviceorientation', onOrientation, { passive: true })
      // No data after a moment (desktop, or a browser that withholds it): fall back to idle motion.
      // The listener stays on, so real sensor data arriving later still takes over.
      const timer = window.setTimeout(() => {
        if (!received) root.dataset.mode = 'idle'
      }, 1500)
      return () => {
        window.clearTimeout(timer)
        window.removeEventListener('deviceorientation', onOrientation)
      }
    }

    const setMode = (mode: Mode) => {
      cleanup()
      cleanup = () => {}
      cancelAnimationFrame(frame)
      frame = 0
      pointer = null
      Object.assign(target, { x: 0, y: 0, lx: 0, ly: 0, glow: 0 })
      Object.assign(current, target)
      tilt.style.transform = ''
      light.style.transform = ''
      light.style.opacity = ''
      root.dataset.mode = mode
      if (mode === 'pointer') cleanup = startPointer()
      if (mode === 'orientation') cleanup = startOrientation()
    }

    const chooseMode = () => {
      if (reduced.matches) return setMode('off')
      if (finePointer.matches) return setMode('pointer')
      // iOS only gives orientation after a permission prompt; we never prompt, so it gets idle motion.
      const needsPermission =
        typeof (window.DeviceOrientationEvent as unknown as { requestPermission?: unknown } | undefined)
          ?.requestPermission === 'function'
      if (!('DeviceOrientationEvent' in window) || needsPermission) return setMode('idle')
      setMode('orientation')
    }

    chooseMode()
    reduced.addEventListener('change', chooseMode)
    finePointer.addEventListener('change', chooseMode)
    return () => {
      reduced.removeEventListener('change', chooseMode)
      finePointer.removeEventListener('change', chooseMode)
      cleanup()
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div ref={rootRef} className="crest" data-mode="off">
      <div ref={tiltRef} className="crest__tilt">
        <Image
          className="crest__img"
          src="/images/cronmiller-crest.png"
          alt="The Cronmiller name"
          width={256}
          height={256}
          priority
        />
        <span className="crest__sheen" aria-hidden="true">
          <span ref={lightRef} className="crest__light" />
        </span>
      </div>
    </div>
  )
}
