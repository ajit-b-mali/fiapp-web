// components/toast.js

export const Toast = {
  container: null,

  init() {
    if (!document.getElementById('toast-container')) {
      this.container = document.createElement('div');
      this.container.id = 'toast-container';
      this.container.className = 'fixed top-4 left-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none';
      document.body.appendChild(this.container);
    } else {
      this.container = document.getElementById('toast-container');
    }
  },

  show(message, isError = true, debugInfo = null) {
    if (!this.container) this.init();

    const toast = document.createElement('div');
    const bgColor = isError ? 'bg-red-500' : 'bg-green-500';
    
    // Added 'cursor-pointer', a small '✕' icon hint, and a transition for smooth removal
    let innerHTML = `
      <div class="pointer-events-auto flex w-full flex-col shadow-lg rounded-lg p-4 text-white ${bgColor} animate-[fadeUp_0.3s_ease] cursor-pointer transition-all duration-300 ease-in-out select-none">
        <div class="flex items-start gap-2">
          <span class="text-xl leading-none">${isError ? '⚠️' : '✅'}</span>
          <span class="font-semibold text-sm leading-tight flex-1">${message}</span>
          <span class="text-white/50 text-xs ml-2 mt-1">✕</span>
        </div>
    `;

    // Added onclick="event.stopPropagation()" so clicking inside the debug box to scroll doesn't close the toast
    if (debugInfo) {
      const safeDebugStr = typeof debugInfo === 'object' ? JSON.stringify(debugInfo, null, 2) : String(debugInfo);
      innerHTML += `
        <div class="mt-3 bg-black/20 rounded p-2 text-xs font-mono overflow-x-auto max-h-32 overflow-y-auto" onclick="event.stopPropagation()">
          <pre>${safeDebugStr}</pre>
        </div>
      `;
    }

    innerHTML += `</div>`;
    toast.innerHTML = innerHTML;

    // Get the inner card element to apply animations and listeners
    const toastCard = toast.firstElementChild;
    this.container.appendChild(toast);

    let isDismissed = false;

    // --- 1. The Dismiss Logic ---
    const dismissToast = (direction = 'up') => {
      if (isDismissed) return;
      isDismissed = true;
      
      // Animate out based on how it was dismissed
      if (direction === 'right') {
        toastCard.style.transform = 'translateX(100%)';
      } else if (direction === 'left') {
        toastCard.style.transform = 'translateX(-100%)';
      } else {
        toastCard.style.transform = 'translateY(-20px)'; // Default for tap/timeout
      }
      
      toastCard.style.opacity = '0';
      
      // Wait for the CSS transition to finish before removing from DOM
      setTimeout(() => toast.remove(), 300); 
    };

    // --- 2. Tap to Dismiss ---
    toastCard.addEventListener('click', () => dismissToast('up'));

    // --- 3. Swipe to Dismiss (Mobile Touch Events) ---
    let startX = 0;
    
    toastCard.addEventListener('touchstart', (e) => {
      startX = e.touches[0].clientX;
    }, { passive: true });

    toastCard.addEventListener('touchmove', (e) => {
      if (isDismissed) return;
      
      const currentX = e.touches[0].clientX;
      const diffX = currentX - startX;
      
      // If the user swipes more than 50 pixels left or right, trigger dismiss
      if (Math.abs(diffX) > 50) {
        dismissToast(diffX > 0 ? 'right' : 'left');
      }
    }, { passive: true });

    // --- 4. Auto-remove after timeout (Fallback) ---
    const timeout = debugInfo ? 10000 : 4000;
    setTimeout(() => dismissToast('up'), timeout);
  }
};