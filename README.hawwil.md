# حوّل (Hawwil)
Arabic/RTL redesign of https://github.com/francescomazzella/unit-converter-pwa (MIT, (c) 2024 Francesco Mazzella).
See `public/NOTICE.txt` and `public/LICENSE` for the list of changes and the original notice.
Build: `pnpm install && pnpm build` (output in `dist/`, base path `/hawwil/`).

## About dialog (removed from the UI on 4 Dec 2026)
The "About" dialog (credits, privacy text, links to LICENSE/NOTICE) was removed from the interface on the owner's instruction, to be restored later on request.
The component is still in the repo (`src/components/About/`, locale keys `about*` in `public/locales/*/common.json`). To restore it, put back in `src/App.tsx`: `import About from './components/About'`, the `isAboutOpen` state, `handleAboutClose`, the ℹ️ button (`onClick={() => setIsAboutOpen(true)}`) next to the language button, and `<About isOpen={isAboutOpen} onClose={handleAboutClose} />`. The previous `src/App.tsx` is in git history.
`public/LICENSE` and `public/NOTICE.txt` stay deployed at /hawwil/LICENSE and /hawwil/NOTICE.txt.
