// modules/login/login.view.js
import { ServerTarget } from '../../core/server.js';
import { Button } from '../../components/buttons.js';
import { Toast } from '../../components/toast.js';
import { FILogo } from '../../components/logo.js';

export default {
  render() {
    return `
      <div class="flex flex-col justify-center min-h-[80vh] animate-fade-up">
        
        <!-- Header -->
        <div class="text-center mb-10 mt-4">
          <div class="inline-flex items-center justify-center mb-6">
            ${FILogo('w-40 drop-shadow-md')}
          </div>
          <h1 class="text-3xl font-extrabold text-gray-900">Ferrites India</h1>
        </div>

        <!-- Login Form -->
        <div class="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
          <form id="login-form" class="space-y-5">
            <div>
              <label class="block text-sm font-bold text-gray-700 mb-1.5 ml-1">Employee ID / Username</label>
              <input 
                type="text" 
                id="username" 
                class="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl px-4 py-3.5 outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 transition-all font-medium" 
                placeholder="Enter your ID"
                required>
            </div>
            
            <div>
              <label class="block text-sm font-bold text-gray-700 mb-1.5 ml-1">Password</label>
              <input 
                type="password" 
                id="password" 
                class="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl px-4 py-3.5 outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 transition-all font-medium" 
                placeholder="••••••••"
                required>
            </div>
            
            <div class="pt-2">
              ${Button('Sign In', 'login-btn')}
            </div>
          </form>
        </div>

        <!-- Footer -->
        <p class="text-center text-sm text-gray-400 mt-8">
          Contact the IT Team if you need account access.<br>
          <span id="app-version-display" class="text-xs font-bold opacity-50 mt-2 block"></span>
        </p>
      </div>
    `;
  },
  
  init(router) {
    const form = document.getElementById('login-form');
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const loginBtn = document.getElementById('login-btn');

    const savedUsername = localStorage.getItem('emp_username');
    if (savedUsername) {
      usernameInput.value = savedUsername;
      setTimeout(() => passwordInput.focus(), 100); 
    }

    const versionDisplay = document.getElementById('app-version-display');

    window.receiveAppVersion = (version) => {
        console.log(version);
        if (versionDisplay) versionDisplay.innerText = `v${version}`;
    };
    if (window.AppChannel) {
        window.AppChannel.postMessage(JSON.stringify({ action: 'get_app_version' }));
    } else {
        if (versionDisplay) versionDisplay.innerText = 'vWeb.Beta';
    }

    const getDeviceId = () => new Promise((resolve) => {
        window.receiveDeviceId = (id) => resolve(id);
        
        if (window.AppChannel) {
            window.AppChannel.postMessage(JSON.stringify({ action: 'get_device_id' }));
        } else {
            resolve('desktop-browser-dev'); // Fallback so you can still test on your PC
        }
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const username = usernameInput.value.trim();
      const password = passwordInput.value.trim();

      if (!username || !password) return;

      loginBtn.innerText = "Authenticating...";
      loginBtn.disabled = true;
      loginBtn.classList.add('opacity-75');

      // 1. Target the 'Index' class (since your PHP login function is in Index.php)
      const LoginTarget = new ServerTarget('Index');
      const deviceId = await getDeviceId();
      // 2. Use callLegacy to send variables exactly as PHP expects them
      const data = await LoginTarget.callLegacy('login', { 
        user: username, 
        pass: password,
        key: 'mobileApp',
        app_device_id: deviceId
      });

      // 3. We only get here if the login actually succeeded (api.js handles errors)
      if (data) {
        localStorage.setItem('emp_username', username);
        localStorage.setItem('emp_name', data.name || username);
        localStorage.setItem('emp_id', data.employees_id || '');
        localStorage.setItem('emp_photo', data.ProfilePhoto || ''); 
        localStorage.setItem('access_ids', JSON.stringify(data.access_ids || []));

        if (window.AppChannel) {
            window.AppChannel.postMessage(JSON.stringify({
                action: 'on_login_success',
                emp_id: data.employees_id,
                is_on_leave: false
            }));
        }

        if (window.updateMenuUserInfo) window.updateMenuUserInfo();
        passwordInput.value = '';
        router.navigateReplaceRoot('dashboard');
      }
      
      loginBtn.innerText = "Sign In";
      loginBtn.disabled = false;
      loginBtn.classList.remove('opacity-75');
    });
  }
};