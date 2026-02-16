export const getApiBaseUrl = () => {
  if (typeof window !== 'undefined') {
    // Dynamically use the current host but on port 3001 for the daemon
    return `http://${window.location.hostname}:3001`;
  }
  return 'http://127.0.0.1:3001';
};

export const API_BASE_URL = getApiBaseUrl();
