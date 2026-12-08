// Get API URL from window.ENV (set by server.js) or environment variable
const getApiUrl = (): string => {
  if (typeof window !== 'undefined' && (window as any).ENV_API_URL) {
    return (window as any).ENV_API_URL;
  }
  // Fallback - will be replaced during build
  return 'https://notes-api.onrender.com';
};

export const environment = {
  production: true,
  apiUrl: getApiUrl(),
  wsUrl: getApiUrl().replace('https://', 'wss://').replace('http://', 'ws://')
};
