// API Configuration - Dynamic Base URL
const getApiBaseUrl = () => {
  // Check if running in development or production
  const isDevelopment = import.meta.env.DEV;
  
  // For development, use environment variable or detect network
  if (isDevelopment) {
    // Try to get from environment variable first
    const envUrl = import.meta.env.VITE_API_URL;
    if (envUrl) return envUrl;
    
    // Auto-detect protocol, hostname, and port
    const protocol = window.location.protocol; // http: or https:
    const hostname = window.location.hostname;
    
    // If accessing via localhost, use localhost
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
      return 'http://localhost:5000/api';
    }
    
    // For port forwarding (devtunnels, ngrok, etc.), use same protocol and hostname
    // This fixes HTTPS mixed content errors
    return `${protocol}//${hostname}:5000/api`;
  }
  
  // For production, use relative path or environment variable
  return import.meta.env.VITE_API_URL || '/api';
};

export const API_BASE_URL = getApiBaseUrl();

// Log the API URL for debugging
console.log('🌐 API Base URL:', API_BASE_URL);
console.log('📍 Protocol:', window.location.protocol);
console.log('🌍 Hostname:', window.location.hostname);

// API Endpoints
export const API_ENDPOINTS = {
  // Auth
  REGISTER: `${API_BASE_URL}/register`,
  LOGIN: `${API_BASE_URL}/admin/login`,
  
  // Events
  EVENTS: `${API_BASE_URL}/events`,
  EVENT_BY_ID: (id) => `${API_BASE_URL}/events/${id}`,
  
  // Tickets
  TICKET: (ticketID) => `${API_BASE_URL}/ticket/${ticketID}`,
  
  // Admin
  ADMIN_USERS: `${API_BASE_URL}/admin/users`,
  ADMIN_EVENTS: `${API_BASE_URL}/admin/events`,
  ADMIN_STATS: `${API_BASE_URL}/admin/stats`,
  ADMIN_VERIFY: (ticketID) => `${API_BASE_URL}/admin/verify/${ticketID}`,
  ADMIN_ADD_EVENT: `${API_BASE_URL}/admin/add-event`,
  
  // Health
  HEALTH: `${API_BASE_URL}/health`
};

export default API_BASE_URL;
