// Project SILONG - Shelter & Safety JavaScript

// Global state management
const SILONG = {
    state: {
        currentUser: null,
        weatherData: null,
        evacuationCenters: [],
        emergencyContacts: [],
        pickupRequests: [],
        transportRoutes: [],
        pickupPoints: [],
        isEmergencyMode: false
    },
    
    // Initialize the application
    init() {
        this.loadInitialData();
        this.setupEventListeners();
        this.startWeatherUpdates();
        this.updateLastUpdatedTime();
        this.fetchAndUpdateLiveData();
        this.startLiveRefresh();
        this.checkUserSession();
        // Pre-initialize map if the element exists to avoid missing map issues
        setTimeout(() => {
            const mapEl = document.getElementById('evacuationMap');
            if (mapEl) {
                this.initializeSimpleMap();
                this.refreshMapMarkers();
                // Auto-locate user on load (graceful if blocked)
                this.locateUserOnMap();
            }
            
            // Initialize transport map
            const transportMapEl = document.getElementById('transportMap');
            if (transportMapEl) {
                this.initializeTransportMap();
            }
        }, 0);
    },

    // Load initial data
    loadInitialData() {
        // Mock evacuation centers data - expanded list for pagination
        this.state.evacuationCenters = [
            {
                id: 1,
                name: "Ateneo de Manila University",
                capacity: 300,
                current: 120,
                status: "safe",
                location: { lat: 14.6392, lng: 121.0780 },
                facilities: ["Medical", "Food", "Water", "Restrooms", "Parking"]
            },
            {
                id: 2,
                name: "Manila City Hall",
                capacity: 200,
                current: 45,
                status: "safe",
                location: { lat: 14.5995, lng: 120.9842 },
                facilities: ["Medical", "Food", "Water", "Restrooms"]
            },
            {
                id: 3,
                name: "Manila Central University",
                capacity: 400,
                current: 180,
                status: "safe",
                location: { lat: 14.6000, lng: 120.9800 },
                facilities: ["Medical", "Food", "Water", "Restrooms", "Parking"]
            },
            {
                id: 4,
                name: "Philippine Normal University",
                capacity: 250,
                current: 200,
                status: "warning",
                location: { lat: 14.5900, lng: 120.9900 },
                facilities: ["Medical", "Food", "Water", "Restrooms"]
            },
            {
                id: 5,
                name: "Rizal Park",
                capacity: 500,
                current: 320,
                status: "warning",
                location: { lat: 14.5832, lng: 120.9824 },
                facilities: ["Medical", "Food", "Water", "Restrooms", "Parking"]
            },
            {
                id: 6,
                name: "University of the Philippines Manila",
                capacity: 350,
                current: 330,
                status: "danger",
                location: { lat: 14.5800, lng: 120.9850 },
                facilities: ["Medical", "Food", "Water", "Restrooms", "Parking"]
            },
            {
                id: 7,
                name: "Luneta Park",
                capacity: 300,
                current: 280,
                status: "danger",
                location: { lat: 14.5832, lng: 120.9824 },
                facilities: ["Medical", "Food", "Water"]
            },
            {
                id: 8,
                name: "Manila Zoo",
                capacity: 150,
                current: 45,
                status: "safe",
                location: { lat: 14.5700, lng: 120.9800 },
                facilities: ["Medical", "Food", "Water"]
            },
            {
                id: 9,
                name: "Quirino Grandstand",
                capacity: 600,
                current: 450,
                status: "warning",
                location: { lat: 14.5850, lng: 120.9800 },
                facilities: ["Medical", "Food", "Water", "Restrooms", "Parking"]
            }
        ];

        // Sort centers alphabetically
        this.state.evacuationCenters.sort((a, b) => a.name.localeCompare(b.name));

        // Initialize pagination
        this.state.currentPage = 1;
        this.state.itemsPerPage = 3;
        this.state.totalPages = Math.ceil(this.state.evacuationCenters.length / this.state.itemsPerPage);

        // Placeholder weather data until live fetch completes
        this.state.weatherData = null;

        // Emergency contacts
        this.state.emergencyContacts = [
            { name: "National Emergency Hotline", number: "911", type: "emergency" },
            { name: "Manila Disaster Risk Reduction", number: "+63 2 8527 4961", type: "local" },
            { name: "Philippine Red Cross", number: "143", type: "rescue" },
            { name: "MMDA Emergency", number: "136", type: "traffic" }
        ];

        // Transportation routes and pickup points
        this.state.transportRoutes = [
            {
                id: 1,
                name: "Route 1: North Manila",
                pickupPoints: [
                    { lat: 14.6500, lng: 120.9800, name: "Blumentritt Station" },
                    { lat: 14.6400, lng: 120.9900, name: "La Loma Terminal" },
                    { lat: 14.6300, lng: 121.0000, name: "Sampaloc Market" }
                ],
                destination: "Ateneo de Manila University",
                frequency: "Every 30 minutes",
                status: "active"
            },
            {
                id: 2,
                name: "Route 2: Central Manila",
                pickupPoints: [
                    { lat: 14.6000, lng: 120.9800, name: "Quiapo Church" },
                    { lat: 14.5900, lng: 120.9900, name: "Manila City Hall" },
                    { lat: 14.5800, lng: 121.0000, name: "Rizal Park" }
                ],
                destination: "Manila Central University",
                frequency: "Every 20 minutes",
                status: "active"
            },
            {
                id: 3,
                name: "Route 3: South Manila",
                pickupPoints: [
                    { lat: 14.5700, lng: 120.9800, name: "Ermita Terminal" },
                    { lat: 14.5600, lng: 120.9900, name: "Malate Square" },
                    { lat: 14.5500, lng: 121.0000, name: "Luneta Park" }
                ],
                destination: "University of the Philippines Manila",
                frequency: "Every 25 minutes",
                status: "active"
            }
        ];

        this.state.pickupPoints = [
            { lat: 14.6500, lng: 120.9800, name: "Blumentritt Station", capacity: 50, current: 12 },
            { lat: 14.6400, lng: 120.9900, name: "La Loma Terminal", capacity: 40, current: 8 },
            { lat: 14.6300, lng: 121.0000, name: "Sampaloc Market", capacity: 60, current: 25 },
            { lat: 14.6000, lng: 120.9800, name: "Quiapo Church", capacity: 80, current: 45 },
            { lat: 14.5900, lng: 120.9900, name: "Manila City Hall", capacity: 70, current: 30 },
            { lat: 14.5800, lng: 121.0000, name: "Rizal Park", capacity: 100, current: 65 },
            { lat: 14.5700, lng: 120.9800, name: "Ermita Terminal", capacity: 45, current: 18 },
            { lat: 14.5600, lng: 120.9900, name: "Malate Square", capacity: 55, current: 22 },
            { lat: 14.5500, lng: 121.0000, name: "Luneta Park", capacity: 90, current: 55 }
        ];
    },

    // Setup event listeners
    setupEventListeners() {
        // Emergency button
        const emergencyBtn = document.getElementById('emergencyBtn');
        const emergencyModal = document.getElementById('emergencyModal');
        const closeEmergencyModal = document.getElementById('closeEmergencyModal');

        if (emergencyBtn) {
            emergencyBtn.addEventListener('click', () => {
                this.showModal('emergencyModal');
            });
        }

        if (closeEmergencyModal) {
            closeEmergencyModal.addEventListener('click', () => {
                this.hideModal('emergencyModal');
            });
        }


        // Navigation buttons
        const findShelterBtn = document.getElementById('findShelterBtn');
        const toggleEvacuationSitesBtn = document.getElementById('toggleEvacuationSites');
        const addSiteBtn = document.getElementById('addSiteBtn');

        if (findShelterBtn) {
            findShelterBtn.addEventListener('click', () => {
                this.findNearestShelter();
            });
        }

        if (toggleEvacuationSitesBtn) {
            toggleEvacuationSitesBtn.addEventListener('click', () => {
                this.toggleEvacuationSites();
            });
        }

        // Add site modal
        const addSiteModal = document.getElementById('addSiteModal');
        const closeAddSiteModal = document.getElementById('closeAddSiteModal');
        if (addSiteBtn) {
            addSiteBtn.addEventListener('click', () => this.showModal('addSiteModal'));
        }
        if (closeAddSiteModal) {
            closeAddSiteModal.addEventListener('click', () => this.hideModal('addSiteModal'));
        }
        const addSiteForm = document.querySelector('.add-site-form');
        if (addSiteForm) {
            addSiteForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleAddSite();
            });
        }

        // Pagination controls
        const prevBtn = document.getElementById('prevBtn');
        const nextBtn = document.getElementById('nextBtn');

        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                this.previousPage();
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                this.nextPage();
            });
        }

        // Transportation map controls
        const showTransportRoutesBtn = document.getElementById('showTransportRoutes');
        const showPickupPointsBtn = document.getElementById('showPickupPoints');

        if (showTransportRoutesBtn) {
            showTransportRoutesBtn.addEventListener('click', () => {
                this.showTransportRoutes();
            });
        }

        if (showPickupPointsBtn) {
            showPickupPointsBtn.addEventListener('click', () => {
                this.showPickupPoints();
            });
        }

        // Locate Me button removed; auto-location runs on init

        // No toggle button; map is always visible

        // Close modal when clicking outside
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.hideModal(e.target.id);
            }
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.hideAllModals();
            }
            if (e.key === 'e' && e.ctrlKey) {
                e.preventDefault();
                this.showModal('emergencyModal');
            }
        });
    },

    // Modal functions
    showModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'block';
            document.body.style.overflow = 'hidden';
        }
    },

    hideModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    },

    hideAllModals() {
        const modals = document.querySelectorAll('.modal');
        modals.forEach(modal => {
            modal.style.display = 'none';
        });
        document.body.style.overflow = 'auto';
    },

    /* EDITED by me start */

    // Emergency functions
    callEmergency(number) {
    // Copy emergency number to clipboard
    navigator.clipboard.writeText(number).then(() => {
        this.showNotification(`Emergency number ${number} copied to clipboard!`, 'success');
        
        }).catch(err => {
            console.error('Failed to copy number:', err);
            // Fallback for older browsers
            this.fallbackCopyTextToClipboard(number);
        });
    },
    fallbackCopyTextToClipboard(text) {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
    
    try {
        const successful = document.execCommand('copy');
        if (successful) {
            this.showNotification(`Emergency number ${text} copied to clipboard!`, 'success');
        } else {
            this.showNotification(`Please manually copy: ${text}`, 'warning');
        }
        } catch (err) {
            console.error('Fallback copy failed:', err);
            this.showNotification(`Please manually copy: ${text}`, 'warning');
    }
    
    document.body.removeChild(textArea);
    },
    
    /*end*/




    // Navigation functions
    findNearestShelter() {
        // In a real application, this would use geolocation
        this.showNotification('Finding nearest evacuation center...', 'info');
        
        setTimeout(() => {
            const nearestCenter = this.state.evacuationCenters[0];
            this.showNotification(`Nearest center: ${nearestCenter.name} (${nearestCenter.current}/${nearestCenter.capacity} people)`, 'success');
        }, 1500);
    },

    toggleEvacuationSites() {
        const section = document.getElementById('evacuationCentersSection');
        const button = document.getElementById('toggleEvacuationSites');
        
        if (section.style.display === 'none') {
            section.style.display = 'block';
            button.innerHTML = '<i class="fas fa-eye-slash"></i><span>Hide Sites</span>';
            this.renderEvacuationCenters();
        } else {
            section.style.display = 'none';
            button.innerHTML = '<i class="fas fa-list"></i><span>Evacuation Sites</span>';
        }
    },

    renderEvacuationCenters() {
        const centersList = document.getElementById('centersList');
        const currentPage = document.getElementById('currentPage');
        const totalPages = document.getElementById('totalPages');
        const prevBtn = document.getElementById('prevBtn');
        const nextBtn = document.getElementById('nextBtn');

        if (!centersList) return;

        // Calculate pagination
        const startIndex = (this.state.currentPage - 1) * this.state.itemsPerPage;
        const endIndex = startIndex + this.state.itemsPerPage;
        const currentCenters = this.state.evacuationCenters.slice(startIndex, endIndex);

        // Render centers
        centersList.innerHTML = currentCenters.map(center => {
            const capacityPercentage = Math.round((center.current / center.capacity) * 100);
            return `
                <div class="center-item">
                    <div class="center-info">
                        <h4>${center.name}</h4>
                        <p>Capacity: ${center.capacity} people</p>
                        <p>Current: ${center.current} people (${capacityPercentage}%)</p>
                        <p>Facilities: ${center.facilities.join(', ')}</p>
                </div>
                    <div class="center-status ${center.status}">${this.getStatusText(center.status)}</div>
            </div>
        `;
        }).join('');

        // Update pagination controls
        if (currentPage) currentPage.textContent = this.state.currentPage;
        if (totalPages) totalPages.textContent = this.state.totalPages;
        
        if (prevBtn) prevBtn.disabled = this.state.currentPage === 1;
        if (nextBtn) nextBtn.disabled = this.state.currentPage === this.state.totalPages;

        // Map is always visible; keep it in sync
        this.initializeSimpleMap();
        this.refreshMapMarkers();
        setTimeout(() => {
            if (this.state.map) this.state.map.invalidateSize();
        }, 100);
    },

    previousPage() {
        if (this.state.currentPage > 1) {
            this.state.currentPage--;
            this.renderEvacuationCenters();
        }
    },

    nextPage() {
        if (this.state.currentPage < this.state.totalPages) {
            this.state.currentPage++;
            this.renderEvacuationCenters();
        }
    },

    handleAddSite() {
        const name = document.getElementById('siteName').value.trim();
        const capacity = parseInt(document.getElementById('siteCapacity').value, 10);
        const current = parseInt(document.getElementById('siteCurrent').value, 10);
        const status = document.getElementById('siteStatus').value;
        const facilitiesRaw = document.getElementById('siteFacilities').value.trim();
        const latVal = document.getElementById('siteLat').value;
        const lngVal = document.getElementById('siteLng').value;

        if (!name || isNaN(capacity) || isNaN(current) || capacity <= 0 || current < 0 || current > capacity) {
            this.showNotification('Please provide valid site details.', 'error');
            return;
        }

        const facilities = facilitiesRaw ? facilitiesRaw.split(',').map(f => f.trim()).filter(Boolean) : ["Medical", "Food", "Water"];
        const location = (latVal && lngVal) ? { lat: parseFloat(latVal), lng: parseFloat(lngVal) } : { lat: 14.5995, lng: 120.9842 };

        const newSite = {
            id: Date.now(),
            name,
            capacity,
            current,
            status,
            location,
            facilities
        };

        this.state.evacuationCenters.push(newSite);
        this.state.evacuationCenters.sort((a, b) => a.name.localeCompare(b.name));
        this.state.totalPages = Math.ceil(this.state.evacuationCenters.length / this.state.itemsPerPage);
        this.state.currentPage = 1; // go to first page after add
        this.renderEvacuationCenters();

        // refresh map markers if map is visible
        const mapContainer = document.getElementById('mapContainer');
        if (mapContainer && mapContainer.style.display !== 'none') {
            this.initializeSimpleMap();
            this.refreshMapMarkers();
        }


        this.hideModal('addSiteModal');
        const form = document.querySelector('.add-site-form');
        if (form) form.reset();
        this.showNotification('Evacuation site added.', 'success');
    },

    // Simplified map initialization
    initializeSimpleMap() {
        const mapDiv = document.getElementById('evacuationMap');
        if (!mapDiv) return;

        // Ensure container is visible and has height
        const container = document.getElementById('mapContainer');
        if (container) {
            container.style.display = 'block';
        }
        mapDiv.style.minHeight = mapDiv.style.minHeight || '400px';

        // Ensure Leaflet is available
        if (typeof window.L === 'undefined') {
            console.error('Leaflet library not loaded.');
            mapDiv.innerHTML = '<div style="padding:1rem;color:#e74c3c;">Map failed to load. Check network/Leaflet.</div>';
            return;
        }

        if (!this.state.map) {
            try {
                const map = L.map('evacuationMap');
                map.setView([14.5995, 120.9842], 12);
                L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                    attribution: '© OpenStreetMap contributors',
                    maxZoom: 18
                }).addTo(map);
                this.state.map = map;
                this.state.mapMarkersLayer = L.layerGroup().addTo(map);
                setTimeout(() => map.invalidateSize(), 100);
            } catch (e) {
                console.error('Leaflet init failed:', e);
                mapDiv.innerHTML = '<div style="padding:1rem;color:#e74c3c;">Map initialization error.</div>';
            }
        } else {
            // In case layout changed, revalidate size
            setTimeout(() => this.state.map.invalidateSize(), 100);
        }
    },

    refreshMapMarkers() {
        if (!this.state.map) return;
        // Create layer group if absent
        if (!this.state.mapMarkersLayer) {
            this.state.mapMarkersLayer = L.layerGroup().addTo(this.state.map);
        }
        this.state.mapMarkersLayer.clearLayers();

        const safeIcon = L.divIcon({ className: 'custom-marker safe-marker', html: '<i class="fas fa-home"></i>' });
        const warningIcon = L.divIcon({ className: 'custom-marker warning-marker', html: '<i class="fas fa-home"></i>' });
        const dangerIcon = L.divIcon({ className: 'custom-marker danger-marker', html: '<i class="fas fa-home"></i>' });

        this.state.evacuationCenters.forEach(center => {
            const icon = center.status === 'danger' ? dangerIcon : center.status === 'warning' ? warningIcon : safeIcon;
            const marker = L.marker([center.location.lat, center.location.lng], { icon });
            const capacityPercentage = Math.round((center.current / center.capacity) * 100);
            marker.bindPopup(`
                <div class="map-popup">
                    <h4>${center.name}</h4>
                    <p><strong>Capacity:</strong> ${center.current}/${center.capacity} (${capacityPercentage}%)</p>
                    <p><strong>Status:</strong> ${this.getStatusText(center.status)}</p>
                    <p><strong>Facilities:</strong> ${center.facilities.join(', ')}</p>
                </div>
            `);
            marker.addTo(this.state.mapMarkersLayer);
        });
    },

    locateUserOnMap() {
        if (!this.state.map) {
            this.initializeSimpleMap();
        }
        if (!navigator.geolocation) {
            this.showNotification('Geolocation is not supported by your browser.', 'error');
            return;
        }
        this.showNotification('Locating you...', 'info');
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const lat = pos.coords.latitude;
                const lng = pos.coords.longitude;
                const accuracy = pos.coords.accuracy || 50;

                // Clear previous user marker/circle if any
                if (this.state.userMarker) {
                    this.state.map.removeLayer(this.state.userMarker);
                    this.state.userMarker = null;
                }
                if (this.state.userCircle) {
                    this.state.map.removeLayer(this.state.userCircle);
                    this.state.userCircle = null;
                }

                const userIcon = L.divIcon({ className: 'custom-marker user-marker', html: '<i class="fas fa-user"></i>' });
                this.state.userMarker = L.marker([lat, lng], { icon: userIcon }).addTo(this.state.map).bindPopup('<div class="map-popup"><h4>Your Location</h4></div>');
                this.state.userCircle = L.circle([lat, lng], { radius: accuracy, color: '#3498db', fillColor: '#3498db', fillOpacity: 0.15 }).addTo(this.state.map);
                this.state.map.setView([lat, lng], 14);
                this.showNotification('Location found.', 'success');
            },
            (err) => {
                console.warn('Geolocation error:', err);
                this.showNotification('Unable to get your location. Please allow location access.', 'error');
            },
            { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 }
        );
    },

    // Transportation map functions
    initializeTransportMap() {
        const mapDiv = document.getElementById('transportMap');
        if (!mapDiv) return;

        if (typeof window.L === 'undefined') {
            console.error('Leaflet library not loaded.');
            mapDiv.innerHTML = '<div style="padding:1rem;color:#e74c3c;">Map failed to load. Check network/Leaflet.</div>';
            return;
        }

        if (!this.state.transportMap) {
            try {
                const map = L.map('transportMap').setView([14.5995, 120.9842], 12);
                L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                    attribution: '© OpenStreetMap contributors',
                    maxZoom: 18
                }).addTo(map);
                this.state.transportMap = map;
                this.state.transportMarkersLayer = L.layerGroup().addTo(map);
                setTimeout(() => map.invalidateSize(), 100);
            } catch (e) {
                console.error('Transport map initialization failed:', e);
                mapDiv.innerHTML = `<div style="padding:1rem;color:#e74c3c;">Error initializing transport map: ${e.message}</div>`;
            }
        } else {
            setTimeout(() => this.state.transportMap.invalidateSize(), 100);
        }
    },

    showTransportRoutes() {
        if (!this.state.transportMap) {
            this.initializeTransportMap();
        }
        
        if (!this.state.transportMap) return;

        // Clear existing markers
        if (this.state.transportMarkersLayer) {
            this.state.transportMarkersLayer.clearLayers();
        }

        // Add route markers and lines
        this.state.transportRoutes.forEach(route => {
            // Add pickup points
            route.pickupPoints.forEach(point => {
                const pickupIcon = L.divIcon({ 
                    className: 'custom-marker pickup-marker', 
                    html: '<i class="fas fa-bus"></i>' 
                });
                const marker = L.marker([point.lat, point.lng], { icon: pickupIcon });
                marker.bindPopup(`
                    <div class="map-popup">
                        <h4>${point.name}</h4>
                        <p><strong>Route:</strong> ${route.name}</p>
                        <p><strong>Destination:</strong> ${route.destination}</p>
                        <p><strong>Frequency:</strong> ${route.frequency}</p>
                    </div>
                `);
                marker.addTo(this.state.transportMarkersLayer);
            });

            // Draw route line
            const routeCoords = route.pickupPoints.map(point => [point.lat, point.lng]);
            const polyline = L.polyline(routeCoords, {
                color: '#3498db',
                weight: 4,
                opacity: 0.7
            }).addTo(this.state.transportMarkersLayer);
        });

        this.showNotification('Transport routes displayed on map.', 'success');
    },

    showPickupPoints() {
        if (!this.state.transportMap) {
            this.initializeTransportMap();
        }
        
        if (!this.state.transportMap) return;

        // Clear existing markers
        if (this.state.transportMarkersLayer) {
            this.state.transportMarkersLayer.clearLayers();
        }

        // Add pickup point markers
        this.state.pickupPoints.forEach(point => {
            const capacityPercentage = Math.round((point.current / point.capacity) * 100);
            const status = capacityPercentage >= 80 ? 'danger' : capacityPercentage >= 60 ? 'warning' : 'safe';
            
            const pickupIcon = L.divIcon({ 
                className: `custom-marker pickup-marker ${status}-marker`, 
                html: '<i class="fas fa-map-marker-alt"></i>' 
            });
            
            const marker = L.marker([point.lat, point.lng], { icon: pickupIcon });
            marker.bindPopup(`
                <div class="map-popup">
                    <h4>${point.name}</h4>
                    <p><strong>Capacity:</strong> ${point.current}/${point.capacity} (${capacityPercentage}%)</p>
                    <p><strong>Status:</strong> ${this.getStatusText(status)}</p>
                    <p><strong>Type:</strong> Government Free Ride Pickup Point</p>
                </div>
            `);
            marker.addTo(this.state.transportMarkersLayer);
        });

        this.showNotification('Pickup points displayed on map.', 'success');
    },


    // Weather functions
    startWeatherUpdates() {
        // Update weather data every 5 minutes
        setInterval(() => {
            this.updateWeatherData();
        }, 300000);
        
        // Initial update
        this.updateWeatherData();
    },

    updateWeatherData() {
        // Keep legacy UI responsive even if live fetch is slow
        if (this.state.weatherData) {
            this.updateWeatherDisplay(this.state.weatherData.current);
        this.updateLastUpdatedTime();
        }
    },

    updateWeatherDisplay(weather) {
        const tempElement = document.querySelector('.temperature');
        const conditionElement = document.querySelector('.condition');
        const humidityElement = document.querySelector('.humidity');
        const heatLevelElement = document.querySelector('.heat-level');
        const heatStatusElement = document.querySelector('.heat-status');

        if (tempElement) tempElement.textContent = `${weather.temperature}°C`;
        if (conditionElement) conditionElement.textContent = weather.condition;
        if (humidityElement) humidityElement.textContent = `Humidity: ${weather.humidity}%`;
        if (heatLevelElement) heatLevelElement.textContent = `${weather.heatIndex}°C`;
        
        if (heatStatusElement) {
            if (weather.heatIndex >= 40) {
                heatStatusElement.textContent = "Extreme Risk";
                heatStatusElement.parentElement.querySelector('.heat-level').className = 'heat-level extreme';
            } else if (weather.heatIndex >= 35) {
                heatStatusElement.textContent = "High Risk";
                heatStatusElement.parentElement.querySelector('.heat-level').className = 'heat-level high';
            } else if (weather.heatIndex >= 30) {
                heatStatusElement.textContent = "Moderate Risk";
                heatStatusElement.parentElement.querySelector('.heat-level').className = 'heat-level moderate';
            } else {
                heatStatusElement.textContent = "Low Risk";
                heatStatusElement.parentElement.querySelector('.heat-level').className = 'heat-level low';
            }
        }
    },

    // Live data
    startLiveRefresh() {
        // refresh every 10 minutes
        setInterval(() => this.fetchAndUpdateLiveData(), 10 * 60 * 1000);
    },

    fetchAndUpdateLiveData() {
        this.getLocation((lat, lon) => {
            this.fetchOpenMeteo(lat, lon)
                .then(data => {
                    this.state.weatherData = data;
                    this.updateWeatherDisplay(data.current);
                    this.updateSafetyStatus(data.current);
                    this.updateForecast(data.forecast);
                    this.updateLastUpdatedTime();
                })
                .catch(err => {
                    console.error('Weather fetch failed:', err);
                    this.showNotification('Weather service unavailable. Showing last known data.', 'warning');
                });
        });
    },

    getLocation(cb) {
        const fallback = { lat: 14.5995, lon: 120.9842 }; // Manila
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                pos => cb(pos.coords.latitude, pos.coords.longitude),
                () => cb(fallback.lat, fallback.lon),
                { timeout: 5000 }
            );
        } else {
            cb(fallback.lat, fallback.lon);
        }
    },

    async fetchOpenMeteo(lat, lon) {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,wind_speed_10m,weather_code&hourly=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation_probability,wind_speed_10m&timezone=auto`;
        const res = await fetch(url);
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const json = await res.json();

        const current = {
            temperature: Math.round(json.current.temperature_2m),
            condition: this.mapWeatherCode(json.current.weather_code),
            humidity: Math.round(json.current.relative_humidity_2m),
            heatIndex: Math.round(json.current.apparent_temperature),
            wind: Math.round(json.current.wind_speed_10m),
            precipitation: json.current.precipitation || 0
        };

        const forecast = [0, 1, 2].map(i => ({
            day: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : 'Day 3',
            temp: Math.round(json.hourly.temperature_2m[i] || current.temperature),
            condition: current.condition
        }));

        return { current, forecast };
    },

    mapWeatherCode(code) {
        const map = {
            0: 'Clear',
            1: 'Mainly Clear', 2: 'Partly Cloudy', 3: 'Overcast',
            45: 'Fog', 48: 'Depositing Rime Fog',
            51: 'Light Drizzle', 53: 'Drizzle', 55: 'Dense Drizzle',
            61: 'Light Rain', 63: 'Rain', 65: 'Heavy Rain',
            71: 'Light Snow', 73: 'Snow', 75: 'Heavy Snow',
            80: 'Rain Showers', 81: 'Rain Showers', 82: 'Violent Rain Showers',
            95: 'Thunderstorm'
        };
        return map[code] || 'Unknown';
    },

    updateForecast(forecast) {
        const items = document.querySelectorAll('.forecast-item');
        if (!items || items.length < 3) return;
        forecast.slice(0, 3).forEach((f, idx) => {
            const el = items[idx];
            const day = el.querySelector('.day');
            const temp = el.querySelector('.forecast-temp');
            const cond = el.querySelector('.forecast-condition');
            if (day) day.textContent = f.day;
            if (temp) temp.textContent = `${f.temp}°C`;
            if (cond) cond.textContent = f.condition;
        });
    },

    updateSafetyStatus(current) {
        const set = (id, cls, text, detail) => {
            const indicator = document.getElementById(id);
            if (!indicator) return;
            indicator.classList.remove('safe', 'warning', 'danger');
            indicator.classList.add(cls);
            const textEl = document.getElementById(id.replace('Indicator', 'RiskText'));
            const detailEl = document.getElementById(id.replace('Indicator', 'Detail'));
            if (textEl) textEl.textContent = text;
            if (detailEl) detailEl.textContent = detail;
        };

        // Heat risk via apparent temperature
        const hi = current.heatIndex;
        if (hi >= 40) set('heatIndicator', 'danger', 'Extreme', `Heat index ${hi}°C`);
        else if (hi >= 35) set('heatIndicator', 'warning', 'High', `Heat index ${hi}°C`);
        else set('heatIndicator', 'safe', 'Low', `Heat index ${hi}°C`);

        // Rain risk via precipitation
        const pr = current.precipitation;
        if (pr >= 10) set('rainIndicator', 'danger', 'Severe Rain', `${pr} mm/hr`);
        else if (pr >= 1) set('rainIndicator', 'warning', 'Rain', `${pr} mm/hr`);
        else set('rainIndicator', 'safe', 'Low', `${pr} mm/hr`);

        // Wind advisory
        const wind = current.wind;
        if (wind >= 50) set('windIndicator', 'danger', 'Damaging Wind', `${wind} km/h`);
        else if (wind >= 30) set('windIndicator', 'warning', 'Strong Wind', `${wind} km/h`);
        else set('windIndicator', 'safe', 'Normal', `${wind} km/h`);
    },

    updateLastUpdatedTime() {
        const lastUpdatedElement = document.getElementById('lastUpdated');
        if (lastUpdatedElement) {
            const now = new Date();
            lastUpdatedElement.textContent = now.toLocaleTimeString();
        }
    },

    // Notification system
    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${this.getNotificationIcon(type)}"></i>
                <span>${message}</span>
            </div>
        `;

        // Add styles if not already added
        if (!document.getElementById('notification-styles')) {
            const styles = document.createElement('style');
            styles.id = 'notification-styles';
            styles.textContent = `
                .notification {
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    background: white;
                    padding: 1rem 1.5rem;
                    border-radius: 10px;
                    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
                    z-index: 3000;
                    animation: slideInRight 0.3s ease;
                    max-width: 300px;
                }
                
                .notification.success {
                    border-left: 4px solid #27ae60;
                }
                
                .notification.error {
                    border-left: 4px solid #e74c3c;
                }
                
                .notification.info {
                    border-left: 4px solid #3498db;
                }
                
                .notification.warning {
                    border-left: 4px solid #f39c12;
                }
                
                .notification-content {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                }
                
                .notification-content i {
                    font-size: 1.2rem;
                }
                
                .notification.success .notification-content i {
                    color: #27ae60;
                }
                
                .notification.error .notification-content i {
                    color: #e74c3c;
                }
                
                .notification.info .notification-content i {
                    color: #3498db;
                }
                
                .notification.warning .notification-content i {
                    color: #f39c12;
                }
                
                @keyframes slideInRight {
                    from {
                        transform: translateX(100%);
                        opacity: 0;
                    }
                    to {
                        transform: translateX(0);
                        opacity: 1;
                    }
                }
                
                @keyframes slideOutRight {
                    from {
                        transform: translateX(0);
                        opacity: 1;
                    }
                    to {
                        transform: translateX(100%);
                        opacity: 0;
                    }
                }
            `;
            document.head.appendChild(styles);
        }

        document.body.appendChild(notification);

        // Auto remove after 5 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 5000);
    },

    getNotificationIcon(type) {
        const icons = {
            success: 'check-circle',
            error: 'exclamation-circle',
            info: 'info-circle',
            warning: 'exclamation-triangle'
        };
        return icons[type] || 'info-circle';
    },

    // Utility functions
    formatTime(date) {
        return date.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        });
    },

    formatDate(date) {
        return date.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    },

    // Emergency mode toggle
    toggleEmergencyMode() {
        this.state.isEmergencyMode = !this.state.isEmergencyMode;
        
        if (this.state.isEmergencyMode) {
            document.body.classList.add('emergency-mode');
            this.showNotification('Emergency mode activated', 'warning');
        } else {
            document.body.classList.remove('emergency-mode');
            this.showNotification('Emergency mode deactivated', 'info');
        }
    },

    getStatusText(status) {
        const statusTexts = {
            'safe': 'Available',
            'warning': 'Moderate Capacity',
            'danger': 'Near Full'
        };
        return statusTexts[status] || 'Unknown';
    },

    // User session management
    checkUserSession() {
        const userData = localStorage.getItem('silong_current_user');
        if (userData) {
            try {
                const user = JSON.parse(userData);
                this.state.currentUser = user;
                this.updateUserProfile(user);
                this.showNotification(`Welcome back, ${user.firstName}!`, 'success');
            } catch (e) {
                console.error('Error parsing user data:', e);
                this.clearUserSession();
            }
        } else {
            this.showGuestMode();
        }
    },

    updateUserProfile(user) {
        const userProfileElement = document.querySelector('.user-profile span');
        if (userProfileElement) {
            userProfileElement.textContent = `${user.firstName} ${user.lastName}`;
        }
        
        // Add logout functionality
        const userProfileContainer = document.querySelector('.user-profile');
        if (userProfileContainer && !userProfileContainer.querySelector('.logout-btn')) {
            const logoutBtn = document.createElement('button');
            logoutBtn.className = 'logout-btn';
            logoutBtn.innerHTML = '<i class="fas fa-sign-out-alt"></i> Logout';
            logoutBtn.style.cssText = `
                background: #e74c3c;
                color: white;
                border: none;
                padding: 0.5rem 1rem;
                border-radius: 15px;
                font-size: 0.8rem;
                cursor: pointer;
                margin-left: 0.5rem;
                transition: all 0.3s ease;
            `;
            logoutBtn.addEventListener('click', () => this.logout());
            userProfileContainer.appendChild(logoutBtn);
        }
    },

    showGuestMode() {
        const userProfileElement = document.querySelector('.user-profile span');
        if (userProfileElement) {
            userProfileElement.textContent = 'Guest User';
        }
        
        // Add login button for guests
        const userProfileContainer = document.querySelector('.user-profile');
        if (userProfileContainer && !userProfileContainer.querySelector('.login-btn')) {
            const loginBtn = document.createElement('button');
            loginBtn.className = 'login-btn';
            loginBtn.innerHTML = '<i class="fas fa-sign-in-alt"></i> Login';
            loginBtn.style.cssText = `
                background: #3498db;
                color: white;
                border: none;
                padding: 0.5rem 1rem;
                border-radius: 15px;
                font-size: 0.8rem;
                cursor: pointer;
                margin-left: 0.5rem;
                transition: all 0.3s ease;
            `;
            loginBtn.addEventListener('click', () => {
                window.location.href = 'loginpage.html';
            });
            userProfileContainer.appendChild(loginBtn);
        }
    },

    logout() {
        localStorage.removeItem('silong_current_user');
        localStorage.removeItem('silong_remembered_email');
        this.state.currentUser = null;
        this.showGuestMode();
        this.showNotification('Logged out successfully.', 'info');
        
        // Remove logout button
        const logoutBtn = document.querySelector('.logout-btn');
        if (logoutBtn) {
            logoutBtn.remove();
        }
    },

    clearUserSession() {
        localStorage.removeItem('silong_current_user');
        localStorage.removeItem('silong_remembered_email');
        this.state.currentUser = null;
        this.showGuestMode();
    }
};

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    SILONG.init();
    
    // Add some demo functionality
    console.log('Project SILONG initialized successfully!');
    console.log('Available evacuation centers:', SILONG.state.evacuationCenters);
    console.log('Emergency contacts:', SILONG.state.emergencyContacts);
    
    // Show welcome message
    setTimeout(() => {
        SILONG.showNotification('Welcome to Project SILONG! Stay safe and connected.', 'info');
    }, 1000);
});

// Global functions for HTML onclick handlers
function callEmergency(number) {
    SILONG.callEmergency(number);
}

// Export for potential module use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SILONG;
}

/* Edited by me */
// Scroll to Top Button
const backToTopBtn = document.getElementById("backToTop");

window.addEventListener("scroll", () => {
  if (window.scrollY > 400) {
    backToTopBtn.classList.add("show");
  } else {
    backToTopBtn.classList.remove("show");
  }
});

backToTopBtn.addEventListener("click", () => {
  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
});

/*end*/
