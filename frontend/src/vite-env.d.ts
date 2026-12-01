/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_HELLACO_GATEWAY_URL?: string
  readonly VITE_HELLACO_USE_MOCKS?: string
  readonly VITE_HELLACO_TOKEN?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
