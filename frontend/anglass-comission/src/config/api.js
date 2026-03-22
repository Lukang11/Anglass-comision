const configuredApiUrl = process.env.REACT_APP_API_URL?.trim();
const browserApiUrl =
  typeof window !== "undefined"
    ? `${window.location.protocol}//${window.location.hostname}:8000`
    : "http://localhost:8000";

export const API_URL =
  configuredApiUrl || browserApiUrl;
