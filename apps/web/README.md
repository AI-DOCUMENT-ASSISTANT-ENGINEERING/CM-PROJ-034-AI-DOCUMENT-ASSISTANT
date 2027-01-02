# ProofPage — Next.js 16 + React Bits

Converted from the ProofPage workspace into a Next.js 16 App Router + TypeScript + Tailwind CSS v4 project using React Bits–inspired `framer-motion` components (`src/components/reactbits/ReactBits.tsx`).

## Run locally

```bash
cd apps/web
npm install
npm run dev
```

## Build for production

```bash
npm run build
npm run start
```

## Current demo behavior

- Preloaded documents are sample previews.
- Uploaded files are parsed in the browser and the workspace is saved in browser local storage.
- The profile editor saves display name, role, and photo in this browser only.
- AI analysis is not connected to the current backend yet. The frontend's analysis/chat routes and the backend's authenticated, server-stored document-ID routes have different contracts; do not treat sample AI results as live output.
- Do not use sensitive documents with this demo. Local storage is not encrypted application storage.

The backend currently accepts PDF uploads at `POST /api/v1/documents` and requires its development authorization token. The frontend does not yet upload/synchronize browser documents to that API. `NEXT_PUBLIC_API_BASE_URL` only changes the base URL used by the existing client calls; it does not resolve this contract gap.

## PDF.js worker

`public/pdf.worker.min.mjs` is included (copied from `pdfjs-dist`). If you upgrade `pdfjs-dist`, re-copy `node_modules/pdfjs-dist/build/pdf.worker.min.mjs` to `public/pdf.worker.min.mjs`.
