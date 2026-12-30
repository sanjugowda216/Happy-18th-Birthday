import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import { ChevronLeft, ChevronRight, List } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { PageBack, PageFace } from '@/components/BookPages'
import { AUTHOR, BIRTHDAY, RECIPIENT, pages } from '@/data/book'

const FLIP_MS = 680

export function Scrapbook() {
  const [index, setIndex] = useState(0)
  const [turning, setTurning] = useState<number | null>(null)
  const [direction, setDirection] = useState<'next' | 'prev' | null>(null)
  const [contentsOpen, setContentsOpen] = useState(false)
  const [hintSeen, setHintSeen] = useState(false)
  const [snap, setSnap] = useState(false)
  const [holdClosed, setHoldClosed] = useState(false)
  const zoomedRef = useRef(false)
  const pointer = useRef<{ x: number; y: number } | null>(null)

  const handleZoomChange = (next: boolean) => {
    zoomedRef.current = next
    if (next) setHintSeen(true)
  }
  const reduceMotion = useMemo(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  )

  const lastIndex = pages.length - 1
  const busy = turning !== null
  const wrapping = turning === lastIndex && index === lastIndex && direction === 'next'

  const wrapToStart = () => {
    if (busy) return
    zoomedRef.current = false
    if (reduceMotion) {
      setIndex(0)
      return
    }
    setDirection('next')
    setTurning(lastIndex)
    window.setTimeout(() => {
      setSnap(true)
      setHoldClosed(true)
      setIndex(0)
      setTurning(null)
      setDirection(null)
      window.requestAnimationFrame(() => {
        setHoldClosed(false)
        window.requestAnimationFrame(() => setSnap(false))
      })
    }, FLIP_MS)
  }

  const goForward = () => {
    if (index === lastIndex) wrapToStart()
    else goTo(index + 1)
  }

  const goTo = (next: number, animate = true) => {
    const clamped = Math.max(0, Math.min(lastIndex, next))
    if (clamped === index || busy) return
    zoomedRef.current = false

    if (!animate || reduceMotion) {
      setIndex(clamped)
      return
    }

    if (clamped === index + 1) {
      setDirection('next')
      setTurning(index)
      window.setTimeout(() => {
        setIndex(clamped)
        setTurning(null)
        setDirection(null)
      }, FLIP_MS)
      return
    }

    if (clamped === index - 1) {
      setDirection('prev')
      setTurning(clamped)
      setIndex(clamped)
      window.setTimeout(() => {
        setTurning(null)
        setDirection(null)
      }, FLIP_MS)
      return
    }

    setIndex(clamped)
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight' || event.key === ' ') {
        event.preventDefault()
        goForward()
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        goTo(index - 1)
      }
      if (event.key === 'Home') goTo(0, false)
      if (event.key === 'End') goTo(lastIndex, false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (zoomedRef.current) return
    pointer.current = { x: event.clientX, y: event.clientY }
  }

  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (!pointer.current || zoomedRef.current || busy) {
      pointer.current = null
      return
    }
    const dx = event.clientX - pointer.current.x
    const dy = event.clientY - pointer.current.y
    pointer.current = null
    if ((event.target as HTMLElement).closest('button, a, input')) return
    if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy)) {
      const bounds = event.currentTarget.getBoundingClientRect()
      const tapX = event.clientX - bounds.left
      if (Math.abs(dx) < 12 && Math.abs(dy) < 12) {
        if (index === 0) {
          goTo(1)
          return
        }
        if (tapX > bounds.width * 0.62) goForward()
        if (tapX < bounds.width * 0.38) goTo(index - 1)
      }
      return
    }
    if (dx < 0) goForward()
    else goTo(index - 1)
  }

  return (
    <div className="desk">
      <header className="topbar">
        <div>
          <p className="topbar-kicker">{BIRTHDAY}</p>
          <h1>
            {RECIPIENT.split(' ')[0]} turns 18
          </h1>
        </div>
        <Button
          variant="outline"
          className="contents-btn"
          onClick={() => setContentsOpen(true)}
        >
          <List />
          pages
        </Button>
      </header>

      <div
        className="book-stage"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
      >
        {pages[index]?.kind === 'scan' && !hintSeen ? (
          <p className="side-hint">pinch or double-tap to read the handwriting</p>
        ) : null}
        <div
          className={[
            'book',
            index === 0 ? 'is-closed' : 'is-open',
            wrapping ? 'is-wrapping' : '',
            snap ? 'is-snapping' : '',
          ]
            .filter(Boolean)
            .join(' ')}
        >
          <div className="book-spine" aria-hidden="true" />
          {pages.map((page, pageIndex) => {
            const turned =
              (holdClosed && pageIndex > 0) ||
              (pageIndex < index &&
                turning !== pageIndex &&
                !(wrapping && pageIndex === 0))
            const isTurning = turning === pageIndex
            const visible =
              pageIndex === index ||
              pageIndex === index - 1 ||
              pageIndex === index + 1 ||
              isTurning ||
              (wrapping && pageIndex === 0)

            if (holdClosed && pageIndex > 0) return null
            if (!visible && !turned) return null

            return (
              <article
                key={page.id}
                className={[
                  'leaf',
                  turned ? 'is-turned' : '',
                  isTurning && direction === 'next' ? 'is-turning-next' : '',
                  isTurning && direction === 'prev' ? 'is-turning-prev' : '',
                  wrapping && pageIndex === 0 ? 'is-under-wrap' : '',
                  page.kind === 'cover' || page.kind === 'back' ? 'is-cover' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                style={{
                  zIndex: isTurning
                    ? 40
                    : turned
                      ? pageIndex + 1
                      : pages.length - pageIndex,
                }}
                aria-hidden={pageIndex !== index}
              >
                <div className="leaf-front">
                  <PageFace
                    page={page}
                    onJump={(next) => goTo(next, false)}
                    onZoomChange={handleZoomChange}
                  />
                </div>
                <div className="leaf-back">
                  <PageBack />
                </div>
              </article>
            )
          })}
        </div>
      </div>

      <footer className="bottombar">
        <Button
          variant="outline"
          size="icon-lg"
          className="nav-btn"
          onClick={() => goTo(index - 1)}
          disabled={index === 0 || busy}
          aria-label="Previous page"
        >
          <ChevronLeft />
        </Button>
        <div className="page-meter">
          <span>
            {index + 1} / {pages.length}
          </span>
          <small>{pages[index]?.label}</small>
        </div>
        <Button
          variant="outline"
          size="icon-lg"
          className="nav-btn"
          onClick={goForward}
          disabled={busy}
          aria-label={index === lastIndex ? 'Back to the cover' : 'Next page'}
        >
          <ChevronRight />
        </Button>
      </footer>

      <p className="byline">from {AUTHOR}</p>

      <Sheet open={contentsOpen} onOpenChange={setContentsOpen}>
        <SheetContent side="bottom" className="contents-sheet">
          <span className="sheet-tape" aria-hidden="true" />
          <SheetHeader>
            <SheetTitle>find a page</SheetTitle>
            <SheetDescription>
              tap a name to open that page
            </SheetDescription>
          </SheetHeader>
          <ScrollArea className="contents-scroll">
            <ol className="contents-list-sheet">
              {pages.map((page, pageIndex) => (
                <li key={page.id}>
                  <button
                    type="button"
                    className={pageIndex === index ? 'is-current' : ''}
                    onClick={() => {
                      goTo(pageIndex, false)
                      setContentsOpen(false)
                    }}
                  >
                    <span>{String(pageIndex + 1).padStart(2, '0')}</span>
                    <strong>{page.label}</strong>
                    {page.kind === 'waiting' ? <em>soon</em> : null}
                  </button>
                </li>
              ))}
            </ol>
          </ScrollArea>
        </SheetContent>
      </Sheet>
    </div>
  )
}
