export const RECIPIENT = 'Alex Liao'
export const AUTHOR = 'Sanjana Gowda'
export const BIRTHDAY = 'December 30, 2026'
export const CARD_COUNT = 18
export const CARDS_READY = 18

export type BookPage =
  | { id: 'cover'; kind: 'cover'; label: string; scan: string }
  | { id: string; kind: 'scan'; label: string; scan: string }
  | { id: string; kind: 'waiting'; label: string; from: string }
  | { id: 'back'; kind: 'back'; label: string }

export const SCAN_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp'] as const

export function scanCandidates(stem: string): string[] {
  return SCAN_EXTENSIONS.map((ext) => `./scans/${stem}.${ext}`)
}

const letters: Array<
  | { id: string; label: string; scan: string }
  | { id: string; label: string; waiting: string }
> = [
  { id: 'title', label: '18 letters', scan: 'title' },
  { id: 'grandma', label: 'Grandma', scan: 'grandma' },
  { id: 'mom', label: 'Mom', scan: 'mom' },
  { id: 'dad', label: 'Dad', scan: 'dad' },
  { id: 'felix-brother', label: 'Felix, brother', scan: 'felix-brother' },
  { id: 'felix', label: 'Felix', scan: 'felix' },
  { id: 'max', label: 'Max', scan: 'max' },
  { id: 'peinado', label: 'Ms. Peinado', scan: 'peinado' },
  { id: 'mrinal-1', label: 'Mrinal', scan: 'mrinal-1' },
  { id: 'mrinal-2', label: 'Mrinal, continued', scan: 'mrinal-2' },
  { id: 'aryan', label: 'Aryan', scan: 'aryan' },
  { id: 'arnav-1', label: 'Arnav', scan: 'arnav-1' },
  { id: 'arnav-2', label: 'Arnav, continued', scan: 'arnav-2' },
  { id: 'aadhya', label: 'Aadhya', scan: 'aadhya' },
  { id: 'angammai', label: 'Angammai', scan: 'angammai' },
  { id: 'sloka-1', label: 'Sloka', scan: 'sloka-1' },
  { id: 'sloka-2', label: 'Sloka, continued', scan: 'sloka-2' },
  { id: 'neel-1', label: 'Neel', scan: 'neel-1' },
  { id: 'neel-2', label: 'Neel, continued', scan: 'neel-2' },
  { id: 'atharv-1', label: 'Atharv', scan: 'atharv-1' },
  { id: 'atharv-2', label: 'Atharv, continued', scan: 'atharv-2' },
  { id: 'tran', label: 'Mr. Tran', scan: 'tran' },
  { id: 'varun', label: 'Varun', scan: 'varun' },
  { id: 'sanjana-1', label: 'Sanjana', scan: 'sanjana-1' },
  { id: 'sanjana-2', label: 'Sanjana, continued', scan: 'sanjana-2' },
]

export const pages: BookPage[] = [
  { id: 'cover', kind: 'cover', label: 'Cover', scan: 'cover' },
  ...letters.map((letter) =>
    'waiting' in letter
      ? {
          id: letter.id,
          kind: 'waiting' as const,
          label: letter.label,
          from: letter.waiting,
        }
      : {
          id: letter.id,
          kind: 'scan' as const,
          label: letter.label,
          scan: letter.scan,
        },
  ),
  { id: 'back', kind: 'back', label: 'Back cover' },
]
