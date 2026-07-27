// components/debugger.js
import { CONFIG } from '../core/config.js';

export const Debugger = {
  init() {
    if (!CONFIG.DEBUG_MODE) return;

    // THE FIX: Inject directly into the body without a wrapper div that breaks Flexbox
    document.body.insertAdjacentHTML('beforeend', `
      <!-- Floating Trigger Button -->
      <button id="debug-trigger" class="fixed bottom-24 right-4 w-12 h-12 bg-gray-800/80 backdrop-blur text-white rounded-full shadow-2xl z-[9998] flex items-center justify-center active:scale-95 transition-transform border border-gray-600">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m8 2 1.88 1.88"/><path d="M14.12 3.88 16 2"/><path d="M9 7.13v-1a3.003 3.003 0 1 1 6 0v1"/><path d="M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6"/><path d="M12 20v-9"/><path d="M6.53 9C4.6 8.8 3 7.1 3 5"/><path d="M6 13H2"/><path d="M3 21c0-2.1 1.7-3.9 3.8-4"/><path d="M20.97 5c-2 .2-3.5 1.9-3.5 4"/><path d="M22 13h-4"/><path d="M17.2 17c2.1.1 3.8 1.9 3.8 4"/></svg>
      </button>

      <!-- The Console Panel -->
      <div id="debug-panel" class="fixed inset-x-0 bottom-0 h-[50vh] bg-gray-900/95 backdrop-blur-md z-[9999] hidden flex-col shadow-[0_-10px_40px_rgba(0,0,0,0.3)] border-t border-gray-700">
        <div class="flex items-center justify-between px-4 py-2 bg-gray-950 border-b border-gray-800">
            <span class="text-xs font-bold text-gray-400 tracking-wider">SYSTEM CONSOLE</span>
            <div class="flex gap-4">
                <button id="debug-clear" class="text-xs text-gray-500 hover:text-white uppercase font-bold">Clear</button>
                <button id="debug-close" class="text-xs text-gray-500 hover:text-white uppercase font-bold">Close</button>
            </div>
        </div>
        <div id="debug-logs" class="flex-1 overflow-y-auto p-3 space-y-2 font-mono text-[11px] leading-relaxed"></div>
      </div>
    `);

    const trigger = document.getElementById('debug-trigger');
    const panel = document.getElementById('debug-panel');
    const logsContainer = document.getElementById('debug-logs');

    // UI Toggles
    trigger.onclick = () => { 
        panel.classList.toggle('hidden'); 
        panel.classList.toggle('flex'); 
    };
    document.getElementById('debug-close').onclick = () => { 
        panel.classList.add('hidden'); 
        panel.classList.remove('flex'); 
    };
    document.getElementById('debug-clear').onclick = () => { 
        logsContainer.innerHTML = ''; 
    };

    const formatArg = (arg) => {
      if (arg instanceof Error) {
          return `<span class="text-red-400 font-bold">${arg.name}: ${arg.message}</span><br><pre class="text-[10px] text-red-300/80 mt-1 whitespace-pre-wrap">${arg.stack}</pre>`;
      }
      if (typeof arg === 'object' && arg !== null) {
        try {
          const isArray = Array.isArray(arg);
          const label = isArray ? `Array(${arg.length})` : `Object { ... }`;
          const jsonStr = JSON.stringify(arg, null, 2);
          if (jsonStr === '{}' && Object.keys(arg).length > 0) {
              return `<span class="text-blue-300">[Complex Object]</span>`;
          }
          return `
            <details class="mt-1 w-full">
              <summary class="cursor-pointer text-blue-400 hover:text-blue-300 font-bold select-none inline-block">${label}</summary>
              <pre class="bg-gray-950 p-2 rounded mt-1 overflow-x-auto text-blue-300 border border-gray-800">${jsonStr}</pre>
            </details>
          `;
        } catch (e) {
          return `<span class="text-blue-300">[Circular Object]</span>`;
        }
      }
      return arg;
    };

    // UI Appender
    const printToScreen = (type, args) => {
      const row = document.createElement('div');
      let colorClass = 'text-gray-300';
      let icon = '>';

      if (type === 'warn') { colorClass = 'text-yellow-400'; icon = '⚠'; }
      if (type === 'error') { colorClass = 'text-red-400'; icon = '✖'; }
      if (type === 'info') { colorClass = 'text-cyan-400'; icon = 'ℹ'; }

      const content = Array.from(args).map(formatArg).join(' ');
      
      row.className = `flex gap-2 items-start border-b border-gray-800/50 pb-2 ${colorClass}`;
      row.innerHTML = `<span class="opacity-50 select-none">${icon}</span> <div class="flex-1 break-words">${content}</div>`;
      
      logsContainer.appendChild(row);
      logsContainer.scrollTop = logsContainer.scrollHeight; 
    };

    // Override Native Console Methods
    const methods = ['log', 'warn', 'error', 'info'];
    methods.forEach(method => {
      const original = console[method];
      console[method] = (...args) => {
        original.apply(console, args);
        printToScreen(method, args);
      };
    });

    // Catch Global Unhandled Errors
    window.onerror = (message, source, lineno, colno, error) => {
      console.error(`Global Error: ${message}`, { source, line: lineno });
      return false; 
    };

    // Catch Unhandled Promise Rejections (e.g., failed fetch requests)
    window.onunhandledrejection = (event) => {
      console.error(`Unhandled Promise:`, event.reason);
    };

    console.info("Debugger Initialized. Ready to catch logs.");
  }
};