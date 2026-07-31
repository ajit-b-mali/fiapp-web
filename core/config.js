// core/config.js

export const CONFIG = {
  // 'dev' for local testing, 'prod' for live app
  ENV: 'dev', 
  
  // Set to true to show the floating on-screen console
  DEBUG_MODE: true, 

  // Set to true only when you want to see successful API calls
  LOG_NETWORK: false,

  // URL configurations
  URLS: {
    dev: 'https://ferrites-india.com', // Update this to your local PHP path if needed
    prod: 'https://ferrites-india.com'
  },

  get PROFILE_PHOTO_PATH() {
    return CONFIG.ENV === 'dev' 
      ? 'https://ferrites-india.com/FIProjScripts/Dev/' 
      : 'https://ferrites-india.com/FIProjScripts/Live/';
  },

  get BASE_URL() {
    return this.ENV === 'dev' ? this.URLS.dev : this.URLS.prod;
  }
};