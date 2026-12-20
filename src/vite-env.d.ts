/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Optional URL that receives contact and report forms as JSON. */
  readonly VITE_FORM_ENDPOINT?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
