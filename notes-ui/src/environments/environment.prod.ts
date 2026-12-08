// Get API URL from window.ENV_API_URL (injected by server.js)
function getApiUrl(): string {
  // Check if running in browser
  if (typeof window !== 'undefined') {
    // Wait for ENV_API_URL to be available
    const envApiUrl = (window as any).ENV_API_URL;
    if (envApiUrl) {
      console.log('[Environment] Using API URL from window.ENV_API_URL:', envApiUrl);
      return envApiUrl;
    }
  }
  // Fallback for SSR or if ENV_API_URL not set
  const fallback = 'https://notes-api-lnw5.onrender.com';
  console.log('[Environment] Using fallback API URL:', fallback);
  return fallback;
}

export const environment = {
  production: true,
  get apiUrl() {
    return getApiUrl();
  },
  get wsUrl() {
    const url = getApiUrl();
    return url.replace('https://', 'wss://').replace('http://', 'ws://');
  }
};
