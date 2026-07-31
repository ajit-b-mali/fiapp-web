// modules/out-station/live-tracking.view.js
import { Toast } from '../../components/toast.js';

export default {
    render() {
        return `
            <header class="bg-white px-5 py-4 flex items-center gap-3 sticky top-0 z-50 shadow-sm">
                <button id="hamburger-btn" class="p-2 -ml-2 text-gray-700 active:scale-95 transition-transform">
                    <i data-lucide="menu" class="w-7 h-7"></i>
                </button>
                <h1 class="text-xl font-extrabold text-gray-900">Live Location</h1>
            </header>

            <div class="p-5 animate-fade-up text-center mt-10">
                <div class="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
                    <i data-lucide="navigation" class="w-10 h-10 text-blue-500"></i>
                </div>
                <h2 class="text-2xl font-black text-gray-900 mb-2">Share Live Location</h2>
                <p class="text-sm text-gray-500 mb-10 font-medium px-4">
                    Enable this to share your high-frequency live location with the dispatch team.
                </p>

                <button id="toggle-live-btn" data-active="false" class="w-full bg-blue-600 active:bg-blue-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-blue-500/30 transition-all flex items-center justify-center gap-3 text-lg">
                    <i data-lucide="play" class="w-5 h-5"></i> Start Sharing
                </button>
            </div>
        `;
    },
    
    init(router) {
        document.getElementById('hamburger-btn').addEventListener('click', () => window.openMenu());
        if (window.lucide) window.lucide.createIcons();

        const toggleBtn = document.getElementById('toggle-live-btn');
        const empId = localStorage.getItem('emp_id');

        // Check local storage for existing state
        let isLive = localStorage.getItem('is_live_tracking') === 'true';
        
        const updateUI = () => {
            if (isLive) {
                toggleBtn.innerHTML = `<i data-lucide="square" class="w-5 h-5"></i> Stop Sharing`;
                toggleBtn.className = "w-full bg-red-500 active:bg-red-600 text-white font-bold py-4 rounded-2xl shadow-lg shadow-red-500/30 transition-all flex items-center justify-center gap-3 text-lg animate-pulse";
            } else {
                toggleBtn.innerHTML = `<i data-lucide="play" class="w-5 h-5"></i> Start Sharing`;
                toggleBtn.className = "w-full bg-blue-600 active:bg-blue-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-blue-500/30 transition-all flex items-center justify-center gap-3 text-lg";
            }
            if (window.lucide) window.lucide.createIcons();
        };

        updateUI();

        toggleBtn.addEventListener('click', () => {
            if (!window.AppChannel) {
                return Toast.show("Live tracking requires the native mobile app.", true);
            }

            isLive = !isLive;
            localStorage.setItem('is_live_tracking', isLive);
            updateUI();

            // Send command to Flutter Native App
            window.AppChannel.postMessage(JSON.stringify({
                action: 'toggle_live_tracking',
                emp_id: empId,
                is_live: isLive
            }));

            Toast.show(isLive ? "Live tracking started." : "Live tracking stopped.", false);
        });
    }
};