export const environment = {
  production: true,
  apiUrl: (window as any).env?.API_URL || 'https://notes-api.onrender.com',
  wsUrl: (window as any).env?.WS_URL || 'wss://notes-api.onrender.com'
};
