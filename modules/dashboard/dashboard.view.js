// modules/dashboard/dashboard.view.js
import { FILogo } from '../../components/logo.js';

export default {
  render() {
    // Grab the name saved during login (fallback to username if missing)
    const empName = localStorage.getItem('emp_name') || localStorage.getItem('emp_username') || 'Team Member';
    const firstName = empName.split(' ')[0]; // Just use their first name for the greeting

    return `
      <!-- Top Bar with Hamburger -->
      <header class="bg-white px-5 py-4 flex items-center justify-between sticky top-0 z-40">
        <button id="hamburger-btn" class="p-2 -ml-2 text-gray-700 active:scale-95 transition-transform">
          <svg class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M4 6h16M4 12h16M4 18h16"></path>
          </svg>
        </button>
        <div class="flex items-center justify-center">
          ${FILogo('w-14')}
        </div>
      </header>

      <div class="px-5 pb-8 animate-fade-up">
        
        <!-- Greeting -->
        <section class="mt-4 mb-8">
          <h1 class="text-3xl font-extrabold text-gray-900 tracking-tight">Hello, ${firstName}!</h1>
          <p class="text-gray-500 mt-1 font-medium">Welcome to the Ferrites India portal.</p>
        </section>

        <!-- Notifications Card -->
        <section class="mb-8">
          <div class="flex items-center justify-between mb-3">
            <h2 class="text-lg font-bold text-gray-900">Recent Updates</h2>
            <span class="text-xs font-bold bg-red-500 text-white px-2 py-1 rounded-full">New</span>
          </div>
          <div class="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex gap-4 items-start">
            <div class="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center flex-shrink-0">
              <span class="text-xl">🔔</span>
            </div>
            <div>
              <p class="text-sm font-semibold text-gray-900">System Maintenance</p>
              <p class="text-sm text-gray-500 mt-0.5 leading-relaxed">The ERP will be down for 30 minutes tonight at 2:00 AM IST for routine upgrades.</p>
            </div>
          </div>
        </section>

        <!-- Vision & Core Values -->
        <section class="space-y-4">
          <h2 class="text-lg font-bold text-gray-900 mb-2">Our Foundation</h2>
          
          <div class="bg-gradient-to-br from-blue-600 to-blue-800 p-6 rounded-2xl shadow-md text-white">
            <h3 class="font-bold text-lg mb-2 flex items-center gap-2"><span>🎯</span> Mission & Vision</h3>
            <p class="text-sm text-blue-100 leading-relaxed">
              To be the global leader in soft ferrites by delivering uncompromising quality, continuous innovation, and exceptional value to our partners.
            </p>
          </div>

          <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h3 class="font-bold text-lg mb-4 text-gray-900 flex items-center gap-2"><span>💎</span> Core Values</h3>
            <ul class="space-y-3">
              <li class="flex items-center gap-3">
                <div class="w-8 h-8 rounded-full bg-green-50 text-green-600 flex items-center justify-center text-sm font-bold">1</div>
                <span class="text-sm font-semibold text-gray-700">Uncompromising Quality</span>
              </li>
              <li class="flex items-center gap-3">
                <div class="w-8 h-8 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center text-sm font-bold">2</div>
                <span class="text-sm font-semibold text-gray-700">Customer Centricity</span>
              </li>
              <li class="flex items-center gap-3">
                <div class="w-8 h-8 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center text-sm font-bold">3</div>
                <span class="text-sm font-semibold text-gray-700">Continuous Innovation</span>
              </li>
            </ul>
          </div>
        </section>

      </div>
    `;
  },
  
  init(router) {
    // Attach the globally defined openMenu function to the hamburger button
    const hamburgerBtn = document.getElementById('hamburger-btn');
    hamburgerBtn.addEventListener('click', () => window.openMenu());
  }
};