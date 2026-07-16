// modules/login/login.view.js
import { ServerTarget } from '../../core/server.js';
import { Button } from '../../components/buttons.js';
import { Toast } from '../../components/toast.js';

export default {
  render() {
    return `
      <div class="flex flex-col justify-center min-h-[80vh] animate-fade-up">
        
        <!-- Header -->
        <div class="text-center mb-10 mt-4">
          <div class="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
            <span class="text-3xl">🏢</span>
          </div>
          <h1 class="text-3xl font-extrabold text-gray-900">Employee Portal</h1>
          <p class="text-gray-500 mt-2">Sign in to continue</p>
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
          Contact the IT Team if you need account access.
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
      
      // 2. Use callLegacy to send variables exactly as PHP expects them: user, pass, key
      const data = await LoginTarget.callLegacy('login', { 
        user: username, 
        pass: password,
        key: 'mobileApp' // <-- Your new key to bypass the desktop check!
      });

      // 3. We only get here if the login actually succeeded (api.js handles errors)
      if (data) {
        localStorage.setItem('emp_username', username);
        localStorage.setItem('emp_name', data.name || username);
        localStorage.setItem('emp_id', data.employees_id || '');
        
        Toast.show("Welcome back!", false);
        passwordInput.value = '';

        // Navigate to the dashboard and clear the history stack
        router.navigateReplaceRoot('dashboard');
      } 
      
      loginBtn.innerText = "Sign In";
      loginBtn.disabled = false;
      loginBtn.classList.remove('opacity-75');
    });
  }
};