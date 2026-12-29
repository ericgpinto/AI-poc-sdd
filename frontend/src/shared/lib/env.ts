const DEFAULT_API_URL = "/api";

export const env = {
  get apiUrl(): string {
    return import.meta.env.VITE_API_URL || DEFAULT_API_URL;
  },
};
