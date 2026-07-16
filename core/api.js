// core/api.js
import { Toast } from '../components/toast.js';

const BASE_URL = 'https://ferrites-india.com'; 

export const API = {
  async request(endpoint, options = {}) {
    const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    const url = `${BASE_URL}${cleanEndpoint}`;
    
    // 1. Check if we are sending files
    const isFormData = options.body instanceof FormData;
    
    // 2. Set up base headers
    const headers = {
      'Accept': 'application/json',
      ...options.headers
    };

    // 3. The Magic Fix: Only force JSON if it's NOT a file upload
    if (!isFormData && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }

    // 4. Ensure Content-Type is completely deleted for FormData so the browser can inject the boundary
    if (isFormData) {
      delete headers['Content-Type'];
    }
    
    try {
      const response = await fetch(url, {
        credentials: 'include',
        headers: headers,
        ...options,
      });

      const rawText = await response.text();
      
      console.debug(`API Response from ${url}:`, rawText); // Debugging line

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

      if (json.status === 'error' || json.status === 'failed' || json.status === 'expired') {
        const errorMessage = json.message || json.error || "An error occurred";
        Toast.show(errorMessage, true, json.debug || null);
        return null; 
      }

      return json.data !== undefined ? json.data : json;

    } catch (networkError) {
      Toast.show("Network connection failed. Please check your internet.", true, networkError.message);
      return null;
    }
  },

  get(endpoint) { 
    return this.request(endpoint, { method: 'GET' }); 
  },
  
  post(endpoint, bodyData) { 
    return this.request(endpoint, { method: 'POST', body: JSON.stringify(bodyData) }); 
  },
  
  // Notice how clean this is now! We just pass the formData directly.
  postFormData(endpoint, formData) {
    return this.request(endpoint, {
      method: 'POST',
      body: formData
    });
  }
};