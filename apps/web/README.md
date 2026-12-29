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

## API endpoints

All frontend API calls stay in `src/lib/api.ts`:
- `POST /api/documents/analyze`
- `POST /api/documents/chat`

Set `NEXT_PUBLIC_API_BASE_URL` in `.env.local` if your backend runs on a different origin.

## PDF.js worker

`public/pdf.worker.min.mjs` is included (copied from `pdfjs-dist`). If you upgrade `pdfjs-dist`, re-copy `node_modules/pdfjs-dist/build/pdf.worker.min.mjs` to `public/pdf.worker.min.mjs`.
