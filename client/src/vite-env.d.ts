interface ViteTypeOptions {
  strictImportMetaEnv: unknown;
}

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string;
  readonly VITE_MAP_TILES_DEFAULT_API_URL: string;
  readonly VITE_MAP_TILES_SATELLITE_API_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
