# Happy 18th, Alex

A phone-friendly digital scrapbook from Sanjana Gowda to Alex Liao for his 18th birthday on December 30, 2026. It opens on the real cover, flips like the paper book, and can jump to any page. Pinch or double-tap a page to read the handwriting. Flipping past the last page returns to the cover. Nothing is collected or stored.

The GitHub repo [sanjugowda216/Happy-18th-Birthday](https://github.com/sanjugowda216/Happy-18th-Birthday) was not publicly reachable from this workspace, so this project is ready to copy there and publish with GitHub Pages.

## Pages in the book

The scans live in `public/scans/`, in the same order as the physical scrapbook:

- `cover.jpg`
- `title.jpg`
- letters from Grandma, Mom, Dad, Felix, Max, Ms. Peinado, Mrinal, Aryan, Arnav, Aadhya, Angammai, Sloka, Neel, Atharv, Mr. Tran, Varun, and Sanjana
- one waiting page: Felix, Alex's brother, after Dad
- a closing page

When that card arrives, add `felix-brother.jpg`, then change that entry in `src/data/book.ts` from a waiting page to a scan.

## Run locally

```bash
npm install
npm run dev
```

Then open the local URL Vite prints.

## Publish on GitHub Pages

1. Push this project to `Happy-18th-Birthday`.
2. In the repo, open **Settings → Pages**.
3. Set **Source** to **GitHub Actions**.
4. After the workflow finishes, the book will be at:

`https://sanjugowda216.github.io/Happy-18th-Birthday/`

That is the link to put in the QR code on the last page of the paper scrapbook.

## Build

```bash
npm run build
npm run preview
```
