// core/api.js
import { Toast } from '../components/toast.js';
import { CONFIG } from './config.js'; // Wiring in the config!

export const API = {
  async request(endpoint, options = {}) {
    const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    
    // Dynamic URL from our config file
    const url = `${CONFIG.BASE_URL}${cleanEndpoint}`;
    
    const isFormData = options.body instanceof FormData;
    
    const headers = {
      'Accept': 'application/json',
      ...options.headers
    };

    if (!isFormData && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }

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
      let json;

      try {
        json = JSON.parse(rawText);
      } catch (parseError) {
        console.error(`[API Parse Error] ${cleanEndpoint}`, rawText);
        const safeHtml = rawText.replace(/</g, "&lt;").replace(/>/g, "&gt;");
        Toast.show("Server Error: Invalid Response format.", true, safeHtml.substring(0, 200) + "...");
        return null; 
      }

      // THE FIX: Only log success if we explicitly ask for it
      if (response.ok && CONFIG.LOG_NETWORK) {
          console.info(`[API Success] ${cleanEndpoint}:`, json); 
      }

      if (!response.ok) {
        const errorMsg = json.message || `HTTP Error ${response.status}`;
        console.error(`[API HTTP Error] ${cleanEndpoint}`, json);
        Toast.show(errorMsg, true, json.debug || json);
        return null;
      }

      if (json.status === 'error' || json.status === 'failed' || json.status === 'expired') {
        const errorMessage = json.message || json.error || "An error occurred";
        console.error(`[API Logic Error] ${cleanEndpoint}`, json); 
        Toast.show(errorMessage, true, json.debug || json);
        return null; 
      }

      return json.data !== undefined ? json.data : json;

    } catch (networkError) {
      // CATCH: No internet, or CORS block
      console.error(`[API Network Error] ${cleanEndpoint}`, networkError);
      Toast.show("Network connection failed. Please check your internet.", true, networkError.message);
      return null;
    }
  },

  async download(endpoint, options = {}) {
    const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    const url = `${CONFIG.BASE_URL}${cleanEndpoint}`;

    const response = await fetch(url, {
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
            ...options.headers
        },
        ...options
    });
    console.log(`[API Download] ${cleanEndpoint} - Status: ${response.status}`);
    console.log('[API Download]', response);
    if (!response.ok) {
        throw new Error(`File not found (${response.status})`);
    }

    return response.blob();
  },

  get(endpoint) { 
    return this.request(endpoint, { method: 'GET' }); 
  },
  
  post(endpoint, bodyData) { 
    return this.request(endpoint, { method: 'POST', body: JSON.stringify(bodyData) }); 
  },

  postDownload(endpoint, bodyData) {
    return this.download(endpoint, { method: 'POST', body: JSON.stringify(bodyData) });
  },

  postFormData(endpoint, formData) {
    return this.request(endpoint, {
      method: 'POST',
      body: formData
    });
  }
};