/// <reference types="vite/client" />

export interface ApiConfig {
  baseUrl: string
}

export interface ObservabilityConfig {
  connectionString: string
}

export interface SupabaseConfig {
  url: string
  publicKey: string
}

export interface SentryConfig {
  dsn: string
  org: string
  project: string
  authToken: string
}

export interface AppConfig {
  api: ApiConfig
  observability: ObservabilityConfig
  supabase: SupabaseConfig
  sentry: SentryConfig
  env: string
}

const config: AppConfig = {
  env: import.meta.env.MODE,
  api: {
    baseUrl: import.meta.env.VITE_API_BASE_URL || "http://localhost:3100",
  },
  observability: {
    connectionString: import.meta.env.VITE_APPLICATIONINSIGHTS_CONNECTION_STRING || "",
  },
  supabase: {
    url: import.meta.env.VITE_SUPABASE_URL || "",
    publicKey: import.meta.env.VITE_SUPABASE_PUBLIC_KEY || "",
  },
  sentry: {
    dsn: import.meta.env.VITE_SENTRY_DSN || "",
    org: import.meta.env.VITE_SENTRY_ORG || "",
    project: import.meta.env.VITE_SENTRY_PROJECT || "",
    authToken: import.meta.env.VITE_SENTRY_AUTH_TOKEN || "",
  },
}

export default config
