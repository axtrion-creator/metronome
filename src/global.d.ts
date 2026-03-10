export {}

declare global {
  interface Window {
    metronome?: {
      platform: NodeJS.Platform
      node: string
      chrome: string
      electron: string
    }
  }
}
