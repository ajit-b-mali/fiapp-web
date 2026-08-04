// core/config.js

// 1. Read the environment from the URL (e.g., ?env=live)
// Fallback to 'dev' if you open it in a normal desktop browser without parameters
const urlParams = new URLSearchParams(window.location.search);
const currentEnv = urlParams.get('env') || 'dev'; 

export const CONFIG = {
  // 'local', 'dev', or 'live'
  ENV: currentEnv, 
  
  // 2. Automatically disable the floating console on 'live'
  DEBUG_MODE: currentEnv !== 'live', 

  LOG_NETWORK: false,

  // URL configurations
  URLS: {
    local: 'http://192.168.1.107:5501',
    dev: 'https://ferrites-india.com',
    live: 'https://ferrites-india.com'
  },

  get PROFILE_PHOTO_PATH() {
    return this.ENV === 'live' 
      ? 'https://ferrites-india.com/FIProjScripts/Live/' 
      : 'https://ferrites-india.com/FIProjScripts/Dev/';
  },

  get BASE_URL() {
    if (this.ENV === 'live') return this.URLS.live;
    return this.URLS.dev; // Default
  },

  get SERVER_URL() {
    if (this.ENV === 'live') return '/FIProjScripts/Live/scripts/URLServerConnect.php';
    return '/FIProjScripts/Dev/scripts/URLServerConnect.php';
  }
};