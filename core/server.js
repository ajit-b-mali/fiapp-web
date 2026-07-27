// core/server.js
import { API } from './api.js';

const SERVER_URL = '/FIProjScripts/Dev/scripts/URLServerConnect.php';

// core/server.js (Update these two classes)

export class ServerTarget {
  constructor(targetpage) {
    this.targetpage = targetpage;
  }

  async call(funCall, params = {}) {
    const payload = {
      targetpage: this.targetpage,
      funCall: funCall,
      params: params
      // Removed session_var: let PHP handle it via cookies!
    };
    return await API.post(SERVER_URL, payload);
  }

  async callLegacy(funCall, extraData = {}) {
    const payload = {
      targetpage: this.targetpage,
      funCall: funCall,
      ...extraData
    };
    return await API.post(SERVER_URL, payload);
  }

  batch() {
    return new BatchBuilder(this.targetpage);
  }

  // 3. FILE UPLOADS
  // Added 'encryption = false' to the arguments
  async upload(formData, path = '../Upload/Data', dbentry = false, encryption = false) {
    formData.append('targetpage', this.targetpage);
    formData.append('path', path);
    formData.append('dbentry', dbentry);
    formData.append('encryption', encryption); // Now dynamic!
    formData.append('timestamp', new Date().getTime());
    
    if (!formData.has('funCall')) {
      formData.append('funCall', 'FileUpload'); 
    }

    return await API.postFormData(SERVER_URL, formData);
  }

  async upload(formData, path = '../Upload/Data', dbentry = false, encryption = false, onProgress = null) {
    formData.append('targetpage', this.targetpage);
    formData.append('path', path);
    formData.append('dbentry', dbentry);
    formData.append('encryption', encryption); 
    formData.append('download_count', 0);
    formData.append('timestamp', new Date().getTime());
    
    if (!formData.has('funCall')) {
      formData.append('funCall', 'FileUpload'); 
    }

    // If a progress callback is provided, route it to XHR. Otherwise, fallback to standard fetch.
    if (onProgress) {
      return await API.uploadWithProgress(SERVER_URL, formData, onProgress);
    }
    
    return await API.postFormData(SERVER_URL, formData);
  }

  static download(params = {}) {
      return API.postDownload(SERVER_URL, {
          targetpage: "Index",
          funCall: "FileDownload",
          ...params
      });
  }

  static downloadStream(params = {}, onProgress, signal) {
      return API.postDownloadStream(SERVER_URL, {
          targetpage: "Index",
          funCall: "FileDownload",
          ...params
      }, onProgress, signal);
  }
}

class BatchBuilder {
  constructor(targetpage) {
    this.targetpage = targetpage;
    this.calls = [];
  }

  add(id, fun, params = {}) {
    this.calls.push({ id, fun, params });
    return this; 
  }

  async execute() {
    const payload = {
      targetpage: this.targetpage,
      calls: this.calls
    };
    return await API.post(SERVER_URL, payload);
  }
}