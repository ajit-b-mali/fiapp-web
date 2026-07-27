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
    
    let innerHTML = `
      <div class="pointer-events-auto flex w-full flex-col shadow-lg rounded-lg p-4 text-white ${bgColor} animate-[fadeUp_0.3s_ease] cursor-pointer transition-all duration-300 ease-in-out select-none">
        <div class="flex items-start gap-2">
          <span class="text-xl leading-none">${isError ? '⚠️' : '✅'}</span>
          <span class="font-semibold text-sm leading-tight flex-1">${message}</span>
        </div>
    `;

    // Added event.stopPropagation() to all touch events here so scrolling this box doesn't swipe the toast away
    if (debugInfo) {
      const safeDebugStr = typeof debugInfo === 'object' ? JSON.stringify(debugInfo, null, 2) : String(debugInfo);
      innerHTML += `
        <div class="mt-3 bg-black/20 rounded p-2 text-xs font-mono overflow-x-auto max-h-32 overflow-y-auto" 
             onclick="event.stopPropagation()" 
             ontouchstart="event.stopPropagation()" 
             ontouchmove="event.stopPropagation()">
          <pre>${safeDebugStr}</pre>
        </div>
      `;
    }

    innerHTML += `</div>`;
    toast.innerHTML = innerHTML;

    const toastCard = toast.firstElementChild;
    this.container.appendChild(toast);

    let isDismissed = false;
    let dismissTimeout;

    // --- 1. The Dismiss Logic ---
    const dismissToast = (direction = 'up') => {
      if (isDismissed) return;
      isDismissed = true;
      
      if (direction === 'right') {
        toastCard.style.transform = 'translateX(100%)';
      } else if (direction === 'left') {
        toastCard.style.transform = 'translateX(-100%)';
      } else {
        toastCard.style.transform = 'translateY(-20px)'; 
      }
      
      toastCard.style.opacity = '0';
      setTimeout(() => toast.remove(), 300); 
    };

    // --- 2. Timer Logic (Pause on Hover/Hold) ---
    const timeoutDuration = debugInfo ? 10000 : 4000;

    const startTimer = () => {
      dismissTimeout = setTimeout(() => dismissToast('up'), timeoutDuration);
    };

    const clearTimer = () => {
      clearTimeout(dismissTimeout);
    };

    // Pause timer when hovering (desktop) or touching (mobile)
    toastCard.addEventListener('mouseenter', clearTimer);
    toastCard.addEventListener('mouseleave', startTimer);
    toastCard.addEventListener('touchstart', clearTimer, { passive: true });
    toastCard.addEventListener('touchend', startTimer, { passive: true });

    // --- 3. Tap to Dismiss ---
    toastCard.addEventListener('click', () => dismissToast('up'));

    // --- 4. Swipe to Dismiss (Mobile Touch Events) ---
    let startX = 0;
    
    toastCard.addEventListener('touchstart', (e) => {
      startX = e.touches[0].clientX;
    }, { passive: true });

    toastCard.addEventListener('touchmove', (e) => {
      if (isDismissed) return;
      
      const currentX = e.touches[0].clientX;
      const diffX = currentX - startX;
      
      // Trigger dismiss if swiped more than 50px
      if (Math.abs(diffX) > 50) {
        dismissToast(diffX > 0 ? 'right' : 'left');
      }
    }, { passive: true });

    // Start the countdown initially
    startTimer();
  }
};