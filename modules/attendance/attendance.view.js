// modules/attendance/attendance.view.js
import { ServerTarget } from '../../core/server.js';
import { Toast } from '../../components/toast.js';

const Icons = {
  menu: `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>`,
  in: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/></svg>`,
  out: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`
};

export default {
  render() {
    return `
      <header class="bg-white px-5 py-4 flex items-center gap-3 sticky top-0 z-40 shadow-sm">
        <button id="hamburger-btn" class="p-2 -ml-2 text-gray-700 active:scale-95 transition-transform">
          ${Icons.menu}
        </button>
        <h1 class="text-xl font-extrabold text-gray-900">Attendance</h1>
      </header>

      <div class="flex flex-col justify-center px-5 py-8 animate-fade-up">
        
        <!-- Live Clock -->
        <div class="text-center mb-8">
            <h2 id="live-time" class="text-5xl font-black text-blue-600 tracking-tight mb-2">--:--</h2>
            <p id="live-date" class="text-gray-500 font-bold uppercase tracking-wider text-sm">Loading date...</p>
        </div>

        <!-- NEW: Hours Logged Counter -->
        <div id="logged-hours-container" class="hidden text-center mb-10 bg-green-50 rounded-3xl p-5 border border-green-100">
            <p class="text-xs font-extrabold text-green-600 uppercase tracking-wider">Time Logged Today</p>
            <h3 id="logged-hours-text" class="text-4xl font-black text-green-700 mt-1">0h 0m</h3>
            <p id="lunch-deduction-note" class="text-xs text-orange-600 font-bold mt-2 hidden bg-orange-100/50 inline-block px-3 py-1 rounded-full">
                -30m lunch break deducted
            </p>
        </div>

        <!-- Punch Actions -->
        <div class="space-y-4">
            <button id="mark-in-btn" disabled class="w-full bg-green-500 active:bg-green-600 disabled:bg-gray-300 disabled:opacity-60 disabled:shadow-none text-white font-bold py-5 rounded-2xl shadow-lg shadow-green-500/30 transition-all flex items-center justify-center gap-3 text-lg">
                ${Icons.in} Mark IN
            </button>
            
            <button id="mark-out-btn" disabled class="w-full bg-orange-500 active:bg-orange-600 disabled:bg-gray-300 disabled:opacity-60 disabled:shadow-none text-white font-bold py-5 rounded-2xl shadow-lg shadow-orange-500/30 transition-all flex items-center justify-center gap-3 text-lg">
                ${Icons.out} Mark OUT
            </button>
        </div>
        
        <p class="text-center text-xs text-gray-400 mt-8 font-medium px-4 leading-relaxed">
            Your GPS location is securely recorded with every punch. Ensure you are on-site before marking attendance.
        </p>

      </div>
    `;
  },
  
  async init(router) {
    document.getElementById('hamburger-btn').addEventListener('click', () => window.openMenu());

    const markInBtn = document.getElementById('mark-in-btn');
    const markOutBtn = document.getElementById('mark-out-btn');
    const hoursContainer = document.getElementById('logged-hours-container');
    const hoursText = document.getElementById('logged-hours-text');
    const lunchNote = document.getElementById('lunch-deduction-note');

    let inTimeDateObj = null;

    // ==========================================
    // 1. FETCH TODAY'S ATTENDANCE STATE
    // ==========================================
    const fetchTodayState = async () => {
        const IndexAPI = new ServerTarget('Index');
        const state = await IndexAPI.call('getTodayAttendance');
        
        // Check if there is a valid in_time that doesn't contain '00:00:00'
        if (state && state.in_time && !state.in_time.includes('00:00:00')) {
            // Found IN punch -> Disable IN, Enable OUT
            markInBtn.disabled = true;
            markOutBtn.disabled = false;
            
            // Safari safely parse MySQL datetime ("YYYY-MM-DD HH:MM:SS" -> "YYYY/MM/DD HH:MM:SS")
            inTimeDateObj = new Date(state.in_time.replace(/-/g, '/'));
            hoursContainer.classList.remove('hidden');
        } else {
            // No IN punch -> Enable IN, Disable OUT
            markInBtn.disabled = false;
            markOutBtn.disabled = true;
            
            inTimeDateObj = null;
            hoursContainer.classList.add('hidden');
        }
    };

    // Initialize state immediately
    await fetchTodayState();

    // ==========================================
    // 2. LIVE CLOCK & HOURS CALCULATOR LOGIC
    // ==========================================
    const updateClock = () => {
        if (!document.getElementById('live-time')) return;
        const now = new Date();
        document.getElementById('live-time').innerText = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
        document.getElementById('live-date').innerText = now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

        // Update Logged Hours if punched IN
        if (inTimeDateObj) {
            let diffMins = Math.floor((now - inTimeDateObj) / 60000);
            if (diffMins < 0) diffMins = 0;

            const dayName = now.toLocaleDateString('en-US', { weekday: 'long' });
            
            // Mimic backend logic: deduct 30 mins if duration > 240 mins AND it's not Saturday
            if (dayName !== 'Saturday' && diffMins > 240) {
                diffMins -= 30;
                lunchNote.classList.remove('hidden');
            } else {
                lunchNote.classList.add('hidden');
            }

            const hrs = Math.floor(diffMins / 60);
            const mins = diffMins % 60;
            hoursText.innerText = `${hrs}h ${mins}m`;
        }
    };
    setInterval(updateClock, 1000);
    updateClock();

    // ==========================================
    // 3. NATIVE GPS & SUBMISSION ENGINE
    // ==========================================
    const getGPS = () => new Promise((resolve, reject) => {
        window.receiveNativeLocation = (lat, lon) => resolve({lat, lon});
        window.receiveNativeLocationError = (err) => reject(err);
        
        if (window.AppChannel) {
            window.AppChannel.postMessage(JSON.stringify({ action: 'get_location' }));
        } else {
            resolve({ lat: 18.6298, lon: 73.7997 }); // Fallback
        }
    });

    const formatLegacyDate = (dateObj) => {
        const pad = (n) => n.toString().padStart(2, '0');
        const Y = dateObj.getFullYear(), M = pad(dateObj.getMonth() + 1), D = pad(dateObj.getDate());
        const h = pad(dateObj.getHours()), m = pad(dateObj.getMinutes()), s = pad(dateObj.getSeconds());
        
        const dateOnly = `${Y}-${M}-${D}`;
        const timeOnly = `${h}:${m}:${s}`;
        
        return {
            dateStr: `${dateOnly} 00:00:00.000000`, 
            timeStr: `${dateOnly} ${timeOnly}.000000`,
            zeroStr: `${dateOnly} 00:00:00.000000`
        };
    };

    const submitPunch = async (type) => {
        const empId = localStorage.getItem('emp_id');
        if (!empId) return Toast.show("Employee ID not found. Please log in again.", true);

        const btn = type === 'in' ? markInBtn : markOutBtn;
        const originalText = btn.innerHTML;
        btn.innerHTML = `<span class="animate-pulse">Acquiring GPS...</span>`;
        btn.disabled = true;

        try {
            const coords = await getGPS();
            btn.innerHTML = `<span class="animate-pulse">Syncing...</span>`;

            const now = new Date();
            const fmt = formatLegacyDate(now);

            const payloadArray = [{
                Card_Number: empId,
                Att_month: { date: fmt.dateStr },
                Tot_Min: 0,
                In_Time: { date: type === 'in' ? fmt.timeStr : fmt.zeroStr },
                Out_Time: { date: type === 'out' ? fmt.timeStr : fmt.zeroStr },
                latitude: coords.lat,
                longitude: coords.lon
            }];

            const IndexAPI = new ServerTarget('Index');
            const response = await IndexAPI.callLegacy('postPunchData', {
                payload: JSON.stringify(payloadArray)
            });

            if (response && response.status === 'success') {
                Toast.show(`Successfully marked ${type.toUpperCase()}!`, false);
                // Refresh the UI state after a successful punch
                await fetchTodayState();
                updateClock();
            } else {
                Toast.show("Failed to record attendance.", true);
            }
        } catch (error) {
            Toast.show("GPS Error: Could not locate your device.", true);
            btn.disabled = false;
        } finally {
            btn.innerHTML = originalText;
        }
    };

    markInBtn.onclick = () => submitPunch('in');
    markOutBtn.onclick = () => submitPunch('out');
  }
};