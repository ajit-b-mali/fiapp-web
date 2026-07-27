// modules/out-station/live-map.view.js
import { ServerTarget } from '../../core/server.js';
import { Toast } from '../../components/toast.js';
import { CONFIG } from '../../core/config.js';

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

            <!-- Map Container (Takes up remaining height) -->
            <div id="live-map-container" class="w-full h-[calc(100vh-70px)] bg-gray-100 relative z-0"></div>
        `;
    },
    
    async init(router) {
        document.getElementById('hamburger-btn').addEventListener('click', () => window.openMenu());
        if (window.lucide) window.lucide.createIcons();

        const mapContainer = document.getElementById('live-map-container');
        if (!mapContainer) return;

        // 1. Initialize Leaflet Map (Centered on India by default)
        const map = L.map('live-map-container', { zoomControl: false }).setView([20.5937, 78.9629], 5);
        
        // Add OpenStreetMap Tiles
        L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
            attribution: '&copy; OpenStreetMap contributors & CARTO',
            maxZoom: 19
        }).addTo(map);

        // Move zoom control to bottom right so it doesn't overlap the header
        L.control.zoom({ position: 'bottomright' }).addTo(map);

        let markersLayer = L.featureGroup().addTo(map);
        let pollingInterval = null;

        // 2. Fetch and Render Live Data
        const fetchAndRenderLocations = async (fitBounds = false) => {
            const API = new ServerTarget('Index'); // Change to 'Employees' if you put the PHP function there
            const response = await API.call('getLiveLocations');
            
            markersLayer.clearLayers(); // Clear old markers
            
            if (!response || response.length === 0) {
                Toast.show("No team members are currently live.", false);
                return;
            }

            response.forEach(emp => {
                if (!emp.coordinates || emp.coordinates.length === 0) return;
                
                // Get the last known coordinate from the array
                const lastCoord = emp.coordinates[emp.coordinates.length - 1];
                
                // Build the Profile Photo URL
                const photoUrl = (emp.ProfilePhoto && emp.ProfilePhoto !== 'null') 
                    ? `${CONFIG.PROFILE_PHOTO_PATH}${emp.ProfilePhoto}` 
                    : 'https://ui-avatars.com/api/?background=random&color=fff&name=' + encodeURIComponent(emp.name);

                // Create Custom HTML Icon with Tailwind
                const customIcon = L.divIcon({
                    className: 'custom-leaflet-icon',
                    html: `
                        <div class="relative flex flex-col items-center -mt-8 -ml-6">
                            <!-- Ping Animation -->
                            <div class="absolute w-12 h-12 bg-blue-500 rounded-full animate-ping opacity-20"></div>
                            
                            <!-- Photo -->
                            <div class="relative w-12 h-12 rounded-full border-2 border-blue-500 overflow-hidden bg-white shadow-lg">
                                <img src="${photoUrl}" class="w-full h-full object-cover" onerror="this.src='https://ui-avatars.com/api/?name=Error'">
                            </div>
                            
                            <!-- Name Badge -->
                            <div class="bg-gray-900 text-white px-2 py-0.5 rounded text-[10px] font-bold shadow-md mt-1 whitespace-nowrap z-10">
                                ${emp.name.split(' ')[0]} <span class="text-blue-300 font-normal ml-1">${lastCoord.time}</span>
                            </div>
                            
                            <!-- Pointer Arrow -->
                            <div class="w-0 h-0 border-l-[6px] border-r-[6px] border-t-[8px] border-l-transparent border-r-transparent border-t-gray-900 -mt-0.5"></div>
                        </div>
                    `,
                    iconSize: [0, 0], 
                    iconAnchor: [0, 0] // Anchors to the bottom tip of the arrow
                });

                // Add Marker to Map
                L.marker([lastCoord.lat, lastCoord.lng], { icon: customIcon })
                    .bindPopup(`<b>${emp.name}</b><br>Last updated: ${lastCoord.time}`)
                    .addTo(markersLayer);
            });

            // Adjust map view to fit all markers (only on first load or explicit refresh)
            if (fitBounds && markersLayer.getBounds().isValid()) {
                map.fitBounds(markersLayer.getBounds(), { padding: [50, 50], maxZoom: 16 });
            }
        };

        // 3. Initial Load & Manual Refresh
        await fetchAndRenderLocations(true);

        document.getElementById('refresh-map-btn').addEventListener('click', () => {
            fetchAndRenderLocations(true);
            Toast.show("Map updated manually.", false);
        });

        // 4. Set up Auto-Polling (Update map silently every 30 seconds)
        pollingInterval = setInterval(() => fetchAndRenderLocations(false), 30000);

        // 5. Cleanup interval if user leaves the page
        const observer = new MutationObserver((mutations) => {
            if (!document.getElementById('live-map-container')) {
                clearInterval(pollingInterval);
                observer.disconnect();
            }
        });
        observer.observe(document.body, { childList: true, subtree: true });
    }
};