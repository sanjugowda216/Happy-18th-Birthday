import { AUTHOR, BIRTHDAY, CARD_COUNT, CARDS_READY, RECIPIENT, type BookPage } from '@/data/book'
import { useScan } from '@/hooks/useScan'
import { ScanView } from '@/components/ScanView'

type PageFaceProps = {
  page: BookPage
  onJump: (index: number) => void
  onZoomChange?: (zoomed: boolean) => void
}

function PaperDecor() {
  return (
    <>
      <span className="tape tape-tl" aria-hidden="true" />
      <span className="tape tape-br" aria-hidden="true" />
      <span className="doodle doodle-star" aria-hidden="true">
        ✦
      </span>
      <span className="doodle doodle-heart" aria-hidden="true">
        ♡
      </span>
    </>
  )
}

function CoverFace() {
  const scan = useScan('cover')
  if (scan.status === 'ready') {
    return (
      <div className="page-face cover-face scanned-cover">
        <img src={scan.src} alt={`Scrapbook cover for ${RECIPIENT}`} />
      </div>
    )
  }

  return (
    <div className="page-face cover-face">
      <div className="cover-stitch" />
      <p className="cover-kicker">a scrapbook for</p>
      <h1>
        Happy 18th
        <span>Birthday</span>
      </h1>
      <p className="cover-name">{RECIPIENT}</p>
      <div className="cover-rule" />
      <p className="cover-from">{BIRTHDAY}</p>
      <p className="cover-from">made with love by {AUTHOR}</p>
      <p className="cover-open">tap to open</p>
    </div>
  )
}

function ScanFace({
  page,
  onZoomChange,
}: {
  page: Extract<BookPage, { kind: 'scan' }>
  onZoomChange?: (zoomed: boolean) => void
}) {
  const scan = useScan(page.scan)

  if (scan.status === 'ready') {
    return (
      <div className="page-face scan-page">
        <ScanView
          stem={page.scan}
          alt={`${page.label} for ${RECIPIENT}`}
          onZoomChange={onZoomChange}
        />
      </div>
    )
  }

  return (
    <div className="page-face paper-face card-placeholder">
      <PaperDecor />
      <p className="page-kicker">{page.label}</p>
      <h2>{scan.status === 'loading' ? 'Opening this page' : 'This page is missing'}</h2>
      <p className="hand-note">
        {scan.status === 'loading'
          ? 'The scrapbook photo is loading.'
          : 'The scan for this page did not load. Try refreshing.'}
      </p>
    </div>
  )
}

function WaitingFace({
  page,
}: {
  page: Extract<BookPage, { kind: 'waiting' }>
}) {
  return (
    <div className="page-face paper-face card-placeholder">
      <PaperDecor />
      <p className="page-kicker">
        {CARDS_READY} of {CARD_COUNT} cards are in
      </p>
      <div className="polaroid">
        <div className="polaroid-photo">💌</div>
        <p>still on its way</p>
      </div>
      <h2>{page.from}&apos;s card is coming</h2>
      <p className="hand-note">
        This page is saved for {page.from}. As soon as the note arrives, the
        real card will go right here.
      </p>
    </div>
  )
}

function BackFace() {
  return (
    <div className="page-face cover-face back-face">
      <div className="cover-stitch" />
      <p className="cover-kicker">{BIRTHDAY}</p>
      <h1>
        Happy 18th
        <span>Alex</span>
      </h1>
      <p className="cover-from">from {AUTHOR}</p>
      <p className="cover-open">officially an adult</p>
    </div>
  )
}

export function PageFace({ page, onZoomChange }: PageFaceProps) {
  switch (page.kind) {
    case 'cover':
      return <CoverFace />
    case 'scan':
      return <ScanFace page={page} onZoomChange={onZoomChange} />
    case 'waiting':
      return <WaitingFace page={page} />
    case 'back':
      return <BackFace />
  }
}

export function PageBack() {
  return (
    <div className="page-face paper-face page-verso">
      <span className="verso-fiber" />
    </div>
  )
}
