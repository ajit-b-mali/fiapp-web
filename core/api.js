// core/api.js
import { Toast } from '../components/toast.js';

// If the webapp is hosted on the same domain as the backend, leave this blank ('').
// If it's on a different server, put your domain here (e.g., 'https://ferrites-india.com').
const BASE_URL = 'https://ferrites-india.com'; 

export const API = {
  async request(endpoint, options = {}) {
    // Make sure we don't double-slash the URL
    const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    const url = `${BASE_URL}${cleanEndpoint}`;
    
    try {
      const response = await fetch(url, {
        credentials: 'include',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      });

      const rawText = await response.text();
      let json;

      try {
        json = JSON.parse(rawText);
      } catch (parseError) {
        const safeHtml = rawText.replace(/</g, "&lt;").replace(/>/g, "&gt;");
        Toast.show("Server Error: Invalid Response format.", true, safeHtml.substring(0, 200) + "...");
        return null; 
      }

      if (!response.ok) {
        const errorMsg = json.message || `HTTP Error ${response.status}`;
        Toast.show(errorMsg, true, json.debug || null);
        return null;
      }

      if (json.status === 'error') {
        Toast.show(json.message || "An error occurred", true, json.debug || null);
        return null; 
      }

      return json.data;
    } catch (networkError) {
      Toast.show("Network connection failed. Please check your internet.", true, networkError.message);
      return null;
    }
  },

  get(endpoint) { return this.request(endpoint, { method: 'GET' }); },
  post(endpoint, bodyData) { 
    return this.request(endpoint, { method: 'POST', body: JSON.stringify(bodyData) }); 
  },
  postFormData(endpoint, formData) {
    return this.request(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': undefined },
      body: formData
    });
  }
};