import { useRef, useState, type PointerEvent, type WheelEvent } from 'react'
import { useScan } from '@/hooks/useScan'

type ScanViewProps = {
  stem: string
  alt: string
  onZoomChange?: (zoomed: boolean) => void
}

export function ScanView({ stem, alt, onZoomChange }: ScanViewProps) {
  const scan = useScan(stem)
  const [scale, setScale] = useState(1)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const pinchStart = useRef<{ distance: number; scale: number } | null>(null)
  const panStart = useRef<{ x: number; y: number; ox: number; oy: number } | null>(
    null,
  )
  const lastTap = useRef(0)

  const setZoom = (next: number) => {
    const clamped = Math.min(4, Math.max(1, next))
    setScale(clamped)
    if (clamped === 1) setOffset({ x: 0, y: 0 })
    onZoomChange?.(clamped > 1.02)
  }

  const distance = () => {
    const pts = [...pointers.current.values()]
    if (pts.length < 2) return 0
    return Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y)
  }

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId)
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })

    if (pointers.current.size === 2) {
      pinchStart.current = { distance: distance(), scale }
      panStart.current = null
    } else if (scale > 1) {
      panStart.current = {
        x: event.clientX,
        y: event.clientY,
        ox: offset.x,
        oy: offset.y,
      }
    }
  }

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!pointers.current.has(event.pointerId)) return
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })

    if (pointers.current.size === 2 && pinchStart.current) {
      const next = pinchStart.current.scale * (distance() / pinchStart.current.distance)
      setZoom(next)
      return
    }

    if (panStart.current && scale > 1) {
      setOffset({
        x: panStart.current.ox + (event.clientX - panStart.current.x),
        y: panStart.current.oy + (event.clientY - panStart.current.y),
      })
    }
  }

  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    pointers.current.delete(event.pointerId)
    if (pointers.current.size < 2) pinchStart.current = null
    if (pointers.current.size === 0) panStart.current = null

    const now = Date.now()
    if (now - lastTap.current < 280) {
      setZoom(scale > 1 ? 1 : 2.2)
    }
    lastTap.current = now
  }

  const onWheel = (event: WheelEvent<HTMLDivElement>) => {
    if (!event.ctrlKey && Math.abs(event.deltaY) < 8) return
    event.preventDefault()
    setZoom(scale + (event.deltaY > 0 ? -0.15 : 0.15))
  }

  if (scan.status !== 'ready') return null

  return (
    <div
      className="scan-frame"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onWheel={onWheel}
    >
      <img
        src={scan.src}
        alt={alt}
        draggable={false}
        style={{
          transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`,
        }}
      />
    </div>
  )
}
