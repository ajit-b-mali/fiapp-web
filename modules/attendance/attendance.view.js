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
        <h1 class="text-xl font-extrabold text-gray-900">Trip Attendance</h1>
      </header>

      <div class="flex flex-col justify-center px-5 py-8 animate-fade-up">

        <!-- No Trip State -->
        <div id="no-trip-state" class="hidden text-center mt-10">
            <div class="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg class="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
            </div>
            <h2 class="text-xl font-bold text-gray-900 mb-2">No Active Trip</h2>
            <p class="text-sm text-gray-500 font-medium">You cannot mark attendance because there is no approved, active trip assigned to you for today.</p>
        </div>

        <div id="attendance-content" class="hidden">
            <!-- Trip Info -->
            <div class="bg-blue-50 border border-blue-100 rounded-xl p-4 mb-6 text-center shadow-sm">
                <p class="text-[10px] font-black text-blue-500 uppercase tracking-widest mb-1">Current Trip</p>
                <h3 id="trip-name-label" class="text-lg font-bold text-blue-900">--</h3>
                <p id="trip-location-label" class="text-xs text-blue-700 font-medium mt-0.5">--</p>
            </div>

            <!-- Live Clock / Static Time -->
            <div class="text-center mb-8">
                <h2 id="live-time" class="text-5xl font-black text-blue-600 tracking-tight mb-2">--:--</h2>
                <p id="live-date" class="text-gray-500 font-bold uppercase tracking-wider text-sm">Loading date...</p>
            </div>

            <!-- Logged Hours Container -->
            <div id="logged-hours-container" class="hidden text-center mb-10 bg-green-50 rounded-3xl p-5 border border-green-100">
                <p class="text-xs font-extrabold text-green-600 uppercase tracking-wider">Time Logged Today</p>
                <h3 id="logged-hours-text" class="text-4xl font-black text-green-700 mt-1">0h 0m</h3>
                <p id="lunch-deduction-note" class="text-xs text-orange-600 font-bold mt-2 hidden bg-orange-100/50 inline-block px-3 py-1 rounded-full">
                    -30m lunch break deducted
                </p>
            </div>

            <!-- Completed State -->
            <div id="completed-state" class="hidden text-center mb-8">
                <div class="inline-block bg-gray-100 text-gray-600 font-bold px-6 py-3 rounded-full text-sm shadow-inner border border-gray-200">
                    ✓ Shift Completed for Today
                </div>
            </div>

            <!-- Punch Actions -->
            <div id="action-buttons" class="space-y-4">
                <button id="mark-in-btn" class="hidden w-full bg-green-500 hover:bg-green-600 active:scale-[0.98] text-white font-bold py-5 rounded-2xl shadow-lg shadow-green-500/30 transition-all flex items-center justify-center gap-3 text-lg">
                    ${Icons.in} Mark IN
                </button>
                
                <button id="mark-out-btn" class="hidden w-full bg-orange-500 hover:bg-orange-600 active:scale-[0.98] text-white font-bold py-5 rounded-2xl shadow-lg shadow-orange-500/30 transition-all flex items-center justify-center gap-3 text-lg">
                    ${Icons.out} Mark OUT
                </button>
            </div>
        </div>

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
    
    let clockInterval = null;
    let isPunchedOut = false;

    // ==========================================
    // 1. FRONTEND GATEKEEPING & UI LOGIC
    // ==========================================
    const fetchTodayState = async () => {
        const IndexAPI = new ServerTarget('Index');
        const state = await IndexAPI.call('getTripAttendanceState');
        
        // Gatekeeper: Reject if no active trip
        if (!state || !state.has_trip) {
            document.getElementById('no-trip-state').classList.remove('hidden');
            document.getElementById('attendance-content').classList.add('hidden');
            return;
        }

        document.getElementById('attendance-content').classList.remove('hidden');
        document.getElementById('trip-name-label').innerText = state.trip_details.name;
        document.getElementById('trip-location-label').innerText = state.trip_details.location;

        const inTimeValid = state.in_time && !state.in_time.includes('00:00:00');
        const outTimeValid = state.out_time && !state.out_time.includes('00:00:00');
        isPunchedOut = outTimeValid;

        if (clockInterval) clearInterval(clockInterval);

        if (outTimeValid) {
            // STOP CLOCK & SHOW COMPLETED HOURS
            document.getElementById('live-time').innerText = "--:--";
            document.getElementById('live-date').innerText = "Shift Ended";
            
            document.getElementById('action-buttons').classList.add('hidden');
            document.getElementById('completed-state').classList.remove('hidden');
            hoursContainer.classList.remove('hidden');
            lunchNote.classList.add('hidden'); 

            const totalMins = parseInt(state.total_min || 0);
            const hrs = Math.floor(totalMins / 60);
            const mins = totalMins % 60;
            hoursText.innerText = `${hrs}h ${mins}m`;
            
        } else {
            // SHOW RUNNING CLOCK
            document.getElementById('action-buttons').classList.remove('hidden');
            document.getElementById('completed-state').classList.add('hidden');

            const inTimeDateObj = inTimeValid ? new Date(state.in_time.replace(/-/g, '/')) : null;

            if (inTimeValid) {
                markInBtn.classList.add('hidden');
                markOutBtn.classList.remove('hidden');
                hoursContainer.classList.remove('hidden');
            } else {
                markInBtn.classList.remove('hidden');
                markOutBtn.classList.add('hidden');
                hoursContainer.classList.add('hidden');
            }

            const updateClock = () => {
                const now = new Date();
                document.getElementById('live-time').innerText = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
                document.getElementById('live-date').innerText = now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

                if (inTimeDateObj) {
                    let diffMins = Math.floor((now - inTimeDateObj) / 60000);
                    if (diffMins < 0) diffMins = 0;

                    const dayName = now.toLocaleDateString('en-US', { weekday: 'long' });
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
            
            clockInterval = setInterval(updateClock, 1000);
            updateClock();
        }
    };

    await fetchTodayState();

    // ==========================================
    // 2. USE EXISTING LEGACY BACKEND PUNCH FUNCTION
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
        if (isPunchedOut) return Toast.show("You have already checked out.", true);

        const empId = localStorage.getItem('emp_id');
        const btn = type === 'in' ? markInBtn : markOutBtn;
        const originalText = btn.innerHTML;
        
        btn.innerHTML = `<span class="animate-pulse">Acquiring GPS...</span>`;
        btn.disabled = true;

        try {
            const coords = await getGPS();
            btn.innerHTML = `<span class="animate-pulse">Syncing...</span>`;

            const now = new Date();
            const fmt = formatLegacyDate(now);

            // Using the exact payload structure your old postPunchData expects
            const payloadArray = [{
                Card_Number: empId,
                Att_month: { date: fmt.dateStr },
                Tot_Min: 0, // Handled automatically by your existing PHP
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
                await fetchTodayState(); 
            } else {
                Toast.show("Failed to record attendance.", true);
                btn.disabled = false;
            }
        } catch (error) {
            Toast.show("GPS Error: Could not locate your device.", true);
            btn.disabled = false;
        } finally {
            if (!btn.disabled) btn.innerHTML = originalText;
        }
    };

    markInBtn.onclick = () => submitPunch('in');
    markOutBtn.onclick = () => submitPunch('out');
  }
};