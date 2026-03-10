# Metronome

A cross-platform desktop metronome powered by Electron, React, and Vite. The renderer is written in TypeScript/React, while the Electron main & preload processes are bundled through `vite-plugin-electron`.

## Development

```bash
npm install
npm run dev
```

`npm run dev` starts Vite in development mode and automatically spawns Electron so you can iterate on the desktop app with hot module replacement.

## Building & Packaging

```bash
npm run electron:build
```

The command above bundles the renderer, main, and preload scripts and then runs `electron-builder` to create installable artifacts inside the `dist/` folder hierarchy.

## Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start Vite + Electron with hot reload |
| `npm run build` | Type-check and build the renderer bundle only |
| `npm run typecheck` | Run TypeScript project references (renderer + Electron) |
| `npm run lint` | Run ESLint across the project |
| `npm run electron:build` | Package the desktop app via `electron-builder` |
