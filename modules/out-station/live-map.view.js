// modules/out-station/live-map.view.js
import { ServerTarget } from '../../core/server.js';
import { Toast } from '../../components/toast.js';
import { CONFIG } from '../../core/config.js';

const getStatusConfig = (status) => {
    const config = {
        'active': { color: 'bg-green-500', border: 'border-green-500', label: 'Live' },
        'gps_off': { color: 'bg-yellow-500', border: 'border-yellow-500', label: 'GPS Disabled' },
        'offline': { color: 'bg-gray-800', border: 'border-gray-800', label: 'Offline' },
        'off_shift': { color: 'bg-white', border: 'border-gray-400', label: 'Off Shift' },
        'leave': { color: 'bg-purple-500', border: 'border-purple-500', label: 'On Leave' },
        'no_permission': { color: 'bg-red-500', border: 'border-red-500', label: 'Permission Denied' }
    };
    return config[status] || config['offline'];
};

export default {
    render() {
        return `
            <header class="bg-white px-5 py-4 flex items-center justify-between sticky top-0 z-50 shadow-sm">
                <div class="flex items-center gap-3">
                    <button id="hamburger-btn" class="p-2 -ml-2 text-gray-700 active:scale-95 transition-transform">
                        <i data-lucide="menu" class="w-7 h-7"></i>
                    </button>
                    <h1 class="text-xl font-extrabold text-gray-900">Live Team Map</h1>
                </div>
                <button id="refresh-map-btn" class="p-2 bg-blue-50 text-blue-600 rounded-lg active:bg-blue-100 transition-colors shadow-sm">
                    <i data-lucide="refresh-cw" class="w-5 h-5"></i>
                </button>
            </header>

            <!-- Map Container -->
            <div id="live-map-container" class="w-full h-[calc(100vh-70px)] bg-gray-100 relative z-0"></div>
        `;
    },
    
    async init(router) {
        document.getElementById('hamburger-btn').addEventListener('click', () => window.openMenu());
        if (window.lucide) window.lucide.createIcons();

        const mapContainer = document.getElementById('live-map-container');
        if (!mapContainer) return;

        // Initialize Leaflet Map (Centered on India by default)
        const map = L.map('live-map-container', { zoomControl: false }).setView([20.5937, 78.9629], 5);

        L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
            attribution: '&copy; OpenStreetMap contributors & CARTO',
            maxZoom: 19
        }).addTo(map);

        requestAnimationFrame(() => map.invalidateSize());
        L.control.zoom({ position: 'bottomright' }).addTo(map);

        let markersLayer = L.featureGroup().addTo(map);
        let pollingInterval = null;

        const fetchAndRenderLocations = async (fitBounds = false) => {
            const API = new ServerTarget('Index'); 
            const response = await API.call('getLiveLocations');
            
            markersLayer.clearLayers(); 
            console.log('Fetched live locations:', response);
            if (!response || response.length === 0) {
                Toast.show("No team members are currently live.", false);
                return;
            }

            response.forEach(emp => {
                if (!emp.last_lat || !emp.last_lng) return;

                const statusConfig = getStatusConfig(emp.tracking_status);
                const photoUrl = (emp.ProfilePhoto && emp.ProfilePhoto !== 'null') 
                    ? `${CONFIG.PROFILE_PHOTO_PATH}${emp.ProfilePhoto}` 
                    : `https://ui-avatars.com/api/?background=random&color=fff&name=${encodeURIComponent(emp.name)}`;

                // FIX: Check for 'active' instead of 'LIVE'
                const pingHtml = emp.tracking_status === 'active' 
                    ? `<div class="absolute w-14 h-14 ${statusConfig.color} rounded-full animate-ping opacity-20"></div>` 
                    : '';

                const customIcon = L.divIcon({
                    className: 'custom-leaflet-icon',
                    html: `
                        <div class="relative flex flex-col items-center">
                            ${pingHtml}
                            
                            <div class="relative w-12 h-12 rounded-full border-4 ${statusConfig.border} overflow-hidden bg-white shadow-lg">
                                <img src="${photoUrl}" class="w-full h-full object-cover">
                            </div>
                            
                            <div class="${statusConfig.color} ${emp.tracking_status === 'off_shift' ? 'text-gray-600' : 'text-white'} px-2 py-0.5 rounded text-[10px] font-bold shadow-md mt-1 whitespace-nowrap z-10 flex items-center gap-1">
                                ${emp.name.split(' ')[0]} • ${statusConfig.label}
                            </div>
                        </div>
                    `,
                    iconSize: [48, 70],
                    iconAnchor: [24, 70]
                });

                // Safely format time
                let timeFormatted = "Unknown";
                if (emp.last_updated) {
                    try {
                        const dateObj = new Date(emp.last_updated.replace(/-/g, '/'));
                        timeFormatted = dateObj.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
                    } catch(e) {}
                }

                L.marker([emp.last_lat, emp.last_lng], { icon: customIcon })
                    .bindPopup(`
                        <div class="text-center min-w-[120px]">
                            <strong class="text-lg">${emp.name}</strong><br/>
                            <span class="text-gray-500 text-sm">Last Update: ${timeFormatted}</span><br/>
                            <div class="flex items-center justify-center gap-2 mt-2">
                                <i data-lucide="battery-medium" class="w-4 h-4"></i> 
                                <span class="font-bold">${emp.battery}%</span>
                            </div>
                        </div>
                    `)
                    .addTo(markersLayer);
            });
            
            if (fitBounds && markersLayer.getBounds().isValid()) {
                map.fitBounds(markersLayer.getBounds(), { padding: [50, 50], maxZoom: 16 });
            }
        };

        await fetchAndRenderLocations(true);

        document.getElementById('refresh-map-btn').addEventListener('click', () => {
            fetchAndRenderLocations(true);
            Toast.show("Map updated manually.", false);
        });

        pollingInterval = setInterval(() => fetchAndRenderLocations(false), 30000);

        const observer = new MutationObserver((mutations) => {
            if (!document.getElementById('live-map-container')) {
                clearInterval(pollingInterval);
                observer.disconnect();
            }
        });
        observer.observe(document.body, { childList: true, subtree: true });
    }
};