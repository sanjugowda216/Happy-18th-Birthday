import { useEffect, useState } from 'react'
import { scanCandidates } from '@/data/book'

type ScanState =
  | { status: 'loading' }
  | { status: 'ready'; src: string }
  | { status: 'missing' }

export function useScan(stem: string | null): ScanState {
  const [state, setState] = useState<ScanState>({ status: 'loading' })

  useEffect(() => {
    if (!stem) return

    let cancelled = false
    const candidates = scanCandidates(stem)

    const tryNext = (index: number) => {
      if (cancelled) return
      if (index >= candidates.length) {
        setState({ status: 'missing' })
        return
      }

      const src = candidates[index]
      const image = new Image()
      image.onload = () => {
        if (!cancelled) setState({ status: 'ready', src })
      }
      image.onerror = () => tryNext(index + 1)
      image.src = src
    }

    setState({ status: 'loading' })
    tryNext(0)

    return () => {
      cancelled = true
    }
  }, [stem])

  if (!stem) return { status: 'missing' }
  return state
}
