/**
 * ============================================================================
 * BHARAT YATRA - SMART INDIA TOURISM ASSISTANT
 * Smart India Hackathon Problem Statement 26204
 * Client Application Logic (app.js)
 * ============================================================================
 */

// Utility DOM Selectors
const el = (s) => document.querySelector(s);
const els = (s) => document.querySelectorAll(s);

// Global State
const state = {
  destinations: [],
  guides: [],
  pois: [],
  activeCategory: 'all',
  selectedDestination: 'jaipur',
  itinerary: null,
  routePlan: null,
  activeDetourFilter: 'all',
  activeDetourRadius: 10,
  gps: {
    lat: 26.9124,
    lng: 75.7873,
    accuracy: 15,
    isLive: false,
    watchId: null
  },
  emergency: {
    type: 'MEDICAL',
    incidentId: null,
    countdown: 3,
    timer: null,
    statusPoll: null
  },
  siren: {
    ctx: null,
    osc: null,
    gain: null,
    isPlaying: false,
    interval: null
  },
  checkin: {
    timer: null,
    remainingSeconds: 0
  },
  map: null,
  mapMarkers: [],
  gpsMarker: null,
  routeStops: [
    { name: 'Ahmedabad', lat: 23.0225, lng: 72.5714 },
    { name: 'Vadodara', lat: 22.3072, lng: 73.1812 },
    { name: 'Surat', lat: 21.1702, lng: 72.8311 },
    { name: 'Mumbai', lat: 19.0760, lng: 72.8777 },
    { name: 'Pune', lat: 18.5204, lng: 73.8567 }
  ]
};

// ============================================================================
// 1. INITIALIZATION & DATA LOADING
// ============================================================================
document.addEventListener('DOMContentLoaded', async () => {
  console.log('🇮🇳 Initializing Bharat Yatra Application...');

  initEventHandlers();
  initMap();
  initRangeInputSync();
  restoreSavedPass();
  updateSavedTripsCount();

  await Promise.all([
    loadDestinations(),
    loadGuides(),
    loadPOIs('jaipur'),
    loadEmergencyServices()
  ]);

  detectGPSLocation();
  calculateMultiCityRoute();
});

function initEventHandlers() {
  // Navigation Smooth Scroll
  els('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId.startsWith('#') && targetId.length > 1) {
        const targetElem = el(targetId);
        if (targetElem) {
          e.preventDefault();
          targetElem.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    });
  });

  // Top Demo Scenario Buttons (Supporting both data-scenario and IDs)
  els('.demo-btn[data-scenario]').forEach(btn => {
    btn.addEventListener('click', () => {
      runTestScenario(btn.dataset.scenario);
    });
  });

  el('#demo-scenario-jaipur')?.addEventListener('click', () => runTestScenario('jaipur-medical'));
  el('#demo-scenario-varanasi')?.addEventListener('click', () => runTestScenario('varanasi'));
  el('#demo-scenario-corridor')?.addEventListener('click', () => runTestScenario('western-corridor'));
  el('#demo-scenario-sos')?.addEventListener('click', () => runTestScenario('goa-safety'));
  el('#demo-reset')?.addEventListener('click', resetApplicationState);

  // Itinerary Form
  el('#planner-form')?.addEventListener('submit', handlePlannerSubmit);
  el('#itin-save-btn')?.addEventListener('click', saveCurrentItinerary);
  el('#itin-print-btn')?.addEventListener('click', () => window.print());

  // Nearby Toggle & Chips
  el('#include-nearby-toggle')?.addEventListener('change', (e) => {
    const chipGroup = el('#nearby-radius-chips');
    if (chipGroup) chipGroup.style.display = e.target.checked ? 'flex' : 'none';
  });

  els('.dist-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      els('.dist-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
    });
  });

  els('.budget-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      els('.budget-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      const tier = chip.dataset.tier;
      const budgetInput = el('#planner-budget-num');
      if (budgetInput) {
        if (tier === 'low') budgetInput.value = 12000;
        if (tier === 'medium') budgetInput.value = 28000;
        if (tier === 'premium') budgetInput.value = 65000;
      }
    });
  });

  // Destination Filters
  els('.dest-filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.cat || btn.dataset.filter;
      if (filter === 'shuffle' || btn.id === 'season-shuffle-btn') {
        shuffleSeasonalDestinations();
      } else {
        filterDestinations(filter);
      }
    });
  });

  // Map Filter Chips & Search (support data-cat and data-layer)
  els('.layer-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      els('.layer-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      const cat = chip.dataset.cat || chip.dataset.layer || 'all';
      renderPOIsOnMap(cat);
    });
  });

  els('.radius-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      els('.radius-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
    });
  });

  el('#map-search-input')?.addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase().trim();
    filterPOIsBySearch(q);
  });

  // Map Controls
  el('#map-recenter-btn')?.addEventListener('click', () => {
    if (!state.map) return;
    if (state.mapEngine === 'leaflet') {
      state.map.setView([state.gps.lat, state.gps.lng], 14);
    } else if (state.mapEngine === 'maplibre') {
      state.map.flyTo({ center: [state.gps.lng, state.gps.lat], zoom: 14, speed: 1.2 });
    }
  });

  el('#map-reset-north-btn')?.addEventListener('click', () => {
    if (state.mapEngine === 'maplibre' && state.map.resetNorth) state.map.resetNorth();
  });

  el('#map-zoom-in-btn')?.addEventListener('click', () => {
    if (state.map) state.map.zoomIn();
  });

  el('#map-zoom-out-btn')?.addEventListener('click', () => {
    if (state.map) state.map.zoomOut();
  });

  // Guide City Filter
  el('#guide-city-filter')?.addEventListener('change', (e) => {
    loadGuides(e.target.value);
  });

  // Multi-City Route Preset Buttons
  els('.preset-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      els('.preset-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      loadRoutePreset(btn.dataset.preset);
    });
  });

  // Add stop button, Clear all button & Enter key
  const addStopBtn = el('#add-stop-btn');
  const newStopInput = el('#new-stop-input') || el('#add-stop-input');
  if (addStopBtn) addStopBtn.addEventListener('click', addStopToRoute);
  el('#clear-all-stops-btn')?.addEventListener('click', clearAllRouteStops);
  if (newStopInput) {
    newStopInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        addStopToRoute();
      }
    });
  }


  // Recalculate route buttons & selects
  el('#recalc-route-btn')?.addEventListener('click', calculateMultiCityRoute);
  el('#calc-route-btn')?.addEventListener('click', calculateMultiCityRoute);
  el('#route-mode-select')?.addEventListener('change', calculateMultiCityRoute);
  el('#route-pref-select')?.addEventListener('change', calculateMultiCityRoute);

  // Detour Category Filters
  els('.det-cat-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      els('.det-cat-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.activeDetourFilter = btn.dataset.cat || btn.dataset.detcat || 'all';
      filterDetourResults();
    });
  });

  // Detour Radius Limit Buttons
  els('.det-rad-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      els('.det-rad-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.activeDetourRadius = parseInt(btn.dataset.detour || btn.dataset.rad || '10', 10);
      calculateMultiCityRoute();
    });
  });


  // Emergency SOS Hub Modal & Controls
  el('#header-sos-btn')?.addEventListener('click', () => openSosModal('tab-trigger'));
  el('#floating-sos-btn')?.addEventListener('click', () => openSosModal('tab-trigger'));
  el('#sos-modal-close')?.addEventListener('click', closeSosModal);

  els('.tab-btn').forEach(tab => {
    tab.addEventListener('click', () => {
      switchSosTab(tab.dataset.tab);
    });
  });

  els('.cat-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      els('.cat-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      state.emergency.type = chip.dataset.type;
    });
  });

  el('#main-sos-trigger')?.addEventListener('click', startSosCountdown);
  el('#instant-dispatch-btn')?.addEventListener('click', triggerInstantSosDispatch);
  el('#cancel-countdown-btn')?.addEventListener('click', cancelSosCountdown);
  el('#resolve-sos-btn')?.addEventListener('click', resolveActiveIncident);
  el('#refresh-gps-btn')?.addEventListener('click', detectGPSLocation);
  el('#gps-btn-detect')?.addEventListener('click', detectGPSLocation);

  // WhatsApp Broadcast
  el('#wa-broadcast-btn')?.addEventListener('click', composeWhatsAppDistress);
  el('#quick-wa-sos')?.addEventListener('click', composeWhatsAppDistress);
  el('#inc-share-wa')?.addEventListener('click', composeWhatsAppDistress);

  // Audio Siren & Visual Strobe
  el('#quick-siren-toggle')?.addEventListener('click', toggleAudioSiren);
  el('#siren-toggle-main')?.addEventListener('click', toggleAudioSiren);
  el('#strobe-toggle-main')?.addEventListener('click', toggleScreenStrobe);
  el('#strobe-overlay')?.addEventListener('click', toggleScreenStrobe);

  // Safety Pass
  el('#save-pass-btn')?.addEventListener('click', saveSafetyPass);
  el('#print-pass-btn')?.addEventListener('click', () => window.print());

  // Saved Trips Drawer
  el('#saved-trips-btn')?.addEventListener('click', openSavedTripsDrawer);
  el('#saved-trips-close')?.addEventListener('click', closeSavedTripsDrawer);
  el('#close-drawer-btn')?.addEventListener('click', closeSavedTripsDrawer);

  // Guide Booking Modal
  el('#guide-modal-close')?.addEventListener('click', closeGuideBookingModal);
  el('#close-guide-booking-btn')?.addEventListener('click', closeGuideBookingModal);
  el('#guide-booking-form')?.addEventListener('submit', handleGuideBookingSubmit);

  // Destination Detail & Locations Modal
  el('#close-dest-modal-btn')?.addEventListener('click', closeDestinationModal);
  el('#dest-detail-modal')?.addEventListener('click', (e) => {
    if (e.target.id === 'dest-detail-modal') closeDestinationModal();
  });

  // Check-in Timers
  els('.checkin-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const minutes = parseInt(chip.dataset.mins, 10);
      startSafetyCheckinTimer(minutes);
    });
  });

  // City Selector in Services Tab
  el('#services-city-select')?.addEventListener('change', (e) => {
    renderLocalEmergencyContacts(e.target.value);
  });
}

function initRangeInputSync() {
  const daysRange = el('#planner-days');
  const daysDisplay = el('#planner-days-val');
  if (daysRange && daysDisplay) {
    daysRange.addEventListener('input', (e) => {
      daysDisplay.textContent = `${e.target.value} ${e.target.value === '1' ? 'Day' : 'Days'}`;
    });
  }
}

// ============================================================================
// 2. MAP ENGINE (LEAFLET & MAPLIBRE GL JS UNIFIED SUPPORT)
// ============================================================================
function initMap() {
  const mapContainer = el('#maplibre-container') || el('#maplibre-map-container');
  if (!mapContainer) return;

  try {
    if (window.L) {
      // Leaflet GIS Engine (100% reliable in all environments)
      state.mapEngine = 'leaflet';
      state.map = L.map(mapContainer, {
        center: [26.9124, 75.7873], // Jaipur
        zoom: 13,
        zoomControl: false
      });

      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }).addTo(state.map);

      console.log('🗺️ Leaflet GIS map engine loaded successfully.');
      setTimeout(() => {
        state.map.invalidateSize();
        renderPOIsOnMap('all');
      }, 200);

    } else if (typeof maplibregl !== 'undefined') {
      // MapLibre GL WebGL Engine
      state.mapEngine = 'maplibre';
      state.map = new maplibregl.Map({
        container: mapContainer.id || mapContainer,
        style: {
          version: 8,
          sources: {
            'osm-tiles': {
              type: 'raster',
              tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
              tileSize: 256,
              attribution: '© OpenStreetMap contributors'
            }
          },
          layers: [
            {
              id: 'osm-layer',
              type: 'raster',
              source: 'osm-tiles',
              minzoom: 0,
              maxzoom: 19
            }
          ]
        },
        center: [75.7873, 26.9124],
        zoom: 12.4
      });

      state.map.on('load', () => {
        console.log('🗺️ MapLibre GL map loaded successfully.');
        renderPOIsOnMap('all');
      });
    }

  } catch (err) {
    console.error('Map initialization failed:', err);
    mapContainer.innerHTML = `<div style="padding: 40px; text-align: center; color: var(--forest);">
      <h3>🗺️ Interactive Map Navigation Active</h3>
      <p>Loaded 10 verified points of interest for ${state.selectedDestination.toUpperCase()}.</p>
    </div>`;
  }
}

async function loadPOIs(city = 'jaipur') {
  try {
    const res = await fetch(`/api/poi?city=${city}`);
    if (!res.ok) return;
    const data = await res.json();
    state.pois = data;
    renderPOIsOnMap('all');
    renderPOISidePanel(data);
  } catch (e) {
    console.warn('Could not fetch POIs:', e);
  }
}

function renderPOIsOnMap(category = 'all') {
  if (!state.map) return;

  // Clear existing markers
  if (state.mapEngine === 'leaflet') {
    state.mapMarkers.forEach(m => state.map.removeLayer(m));
  } else if (state.mapEngine === 'maplibre') {
    state.mapMarkers.forEach(m => m.remove());
  }
  state.mapMarkers = [];

  const filtered = category === 'all' 
    ? state.pois 
    : state.pois.filter(p => p.category === category || p.type === category);

  filtered.forEach(poi => {
    const lat = poi.coordinates.lat;
    const lng = poi.coordinates.lng;
    const color = getCategoryColor(poi.category);
    const emoji = getCategoryEmoji(poi.category);

    const popupHTML = `
      <div style="font-family: var(--font-sans); padding: 4px 6px; min-width: 180px;">
        <span style="font-size: 10px; font-weight: 800; color: ${color}; text-transform: uppercase;">
          ${poi.category} · ★ ${poi.rating || '4.8'}
        </span>
        <h4 style="margin: 3px 0 6px; font-size: 14px; color: #102A22;">${poi.name}</h4>
        <p style="margin: 0 0 6px; font-size: 12px; color: #555;">${poi.address || 'Central Heritage Area'}</p>
        <div style="display: flex; justify-content: space-between; align-items: center; font-size: 11px;">
          <strong style="color: #2E7D32;">● Open Now</strong>
          <span style="color: #666;">Detour: ~${poi.detourKm || 1.2} km</span>
        </div>
      </div>
    `;

    if (state.mapEngine === 'leaflet') {
      const customIcon = L.divIcon({
        className: 'custom-leaflet-marker',
        html: `<div style="width:34px;height:34px;background:${color};border:2px solid #FFFFFF;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:16px;box-shadow:0 4px 12px rgba(0,0,0,0.3);cursor:pointer;">${emoji}</div>`,
        iconSize: [34, 34],
        iconAnchor: [17, 17],
        popupAnchor: [0, -18]
      });

      const marker = L.marker([lat, lng], { icon: customIcon })
        .bindPopup(popupHTML)
        .addTo(state.map);
      state.mapMarkers.push(marker);

    } else if (state.mapEngine === 'maplibre') {
      const markerElem = document.createElement('div');
      markerElem.className = `custom-map-pin pin-${poi.category}`;
      markerElem.innerHTML = `<div style="width:34px;height:34px;background:${color};border:2px solid #FFFFFF;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:16px;box-shadow:0 4px 12px rgba(0,0,0,0.3);cursor:pointer;">${emoji}</div>`;
      const popup = new maplibregl.Popup({ offset: 18 }).setHTML(popupHTML);

      const marker = new maplibregl.Marker({ element: markerElem })
        .setLngLat([lng, lat])
        .setPopup(popup)
        .addTo(state.map);
      state.mapMarkers.push(marker);
    }
  });

  renderPOISidePanel(filtered);
}

function renderPOISidePanel(items) {
  const container = el('#poi-results-list') || el('#map-poi-list');
  const countBadge = el('#poi-count-badge');
  if (!container) return;

  if (countBadge) countBadge.textContent = `${items.length} Found`;

  if (!items || items.length === 0) {
    container.innerHTML = `<p style="padding: 16px; font-size: 12px; color: var(--text-muted); text-align: center;">No points of interest found in this filter.</p>`;
    return;
  }

  container.innerHTML = items.slice(0, 15).map(poi => `
    <div class="poi-item" data-lng="${poi.coordinates.lng}" data-lat="${poi.coordinates.lat}">
      <div class="poi-item-top">
        <span>${getCategoryEmoji(poi.category)} ${poi.name}</span>
        <span style="font-size: 0.76rem; color: var(--gold-dark);">★ ${poi.rating || '4.8'}</span>
      </div>
      <div class="poi-item-meta">
        <span>${poi.category.toUpperCase()} · ${poi.address ? poi.address.split(',')[0] : 'City Hub'}</span>
      </div>
    </div>
  `).join('');

  els('.poi-item').forEach(item => {
    item.addEventListener('click', () => {
      const lat = parseFloat(item.dataset.lat);
      const lng = parseFloat(item.dataset.lng);
      if (state.map && !isNaN(lat) && !isNaN(lng)) {
        if (state.mapEngine === 'leaflet') {
          state.map.setView([lat, lng], 15);
        } else if (state.mapEngine === 'maplibre') {
          state.map.flyTo({ center: [lng, lat], zoom: 15, speed: 1.2 });
        }
      }
    });
  });
}

function filterPOIsBySearch(query) {
  if (!query) {
    renderPOIsOnMap('all');
    return;
  }
  const matched = state.pois.filter(p => 
    p.name.toLowerCase().includes(query) || 
    p.category.toLowerCase().includes(query) ||
    (p.address && p.address.toLowerCase().includes(query))
  );
  renderPOISidePanel(matched);
}

function getCategoryColor(cat) {
  switch (cat) {
    case 'stay': return '#102A22';
    case 'food':
    case 'restaurant': return '#E6A83A';
    case 'attraction':
    case 'sight': return '#D85C3F';
    case 'police':
    case 'hospital':
    case 'safety': return '#D92D20';
    case 'railway':
    case 'transit': return '#6B7280';
    case 'petrol':
    case 'fuel':
    case 'ev_charging':
    case 'ev': return '#0369A1';
    case 'guides': return '#2E7D32';
    default: return '#102A22';
  }
}

function getCategoryEmoji(cat) {
  switch (cat) {
    case 'stay': return '🏨';
    case 'food':
    case 'restaurant': return '🍽️';
    case 'attraction':
    case 'sight': return '🏛️';
    case 'police': return '👮';
    case 'hospital': return '🏥';
    case 'safety': return '🚨';
    case 'railway': return '🚆';
    case 'transit': return '🚆';
    case 'petrol':
    case 'fuel': return '⛽';
    case 'ev_charging':
    case 'ev': return '⚡';
    case 'guides': return '👨‍🏫';
    default: return '📍';
  }
}

// ============================================================================
// 3. GEOLOCATION & LIVE GPS TRACKING
// ============================================================================
function detectGPSLocation() {
  const badge = el('#gps-status-badge');
  const locDisplay = el('#current-location-text');
  const mapGpsText = el('#map-gps-text');

  if (badge) badge.textContent = '📍 Acquiring Satellites...';
  if (locDisplay) locDisplay.textContent = 'Contacting GPS positioning constellation...';

  if ('geolocation' in navigator) {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        state.gps.lat = Number(pos.coords.latitude.toFixed(4));
        state.gps.lng = Number(pos.coords.longitude.toFixed(4));
        state.gps.accuracy = Math.round(pos.coords.accuracy || 15);
        state.gps.isLive = true;

        const label = `${state.gps.lat}° N, ${state.gps.lng}° E (±${state.gps.accuracy}m)`;
        if (badge) {
          badge.textContent = `📍 GPS Live: ${state.gps.lat}, ${state.gps.lng}`;
          badge.className = 'badge-info';
        }
        if (locDisplay) locDisplay.textContent = label;
        if (mapGpsText) mapGpsText.textContent = `GPS Live: ±${state.gps.accuracy}m`;

        updateMapGpsDot();
      },
      (err) => {
        console.warn('Geolocation denied/unavailable. Using destination reference coords.', err.message);
        state.gps.isLive = false;
        const fallbackText = `${state.gps.lat}° N, ${state.gps.lng}° E (Simulated Jaipur Reference)`;
        if (badge) badge.textContent = `📍 GPS Ref: 26.9124, 75.7873`;
        if (locDisplay) locDisplay.textContent = fallbackText;
        if (mapGpsText) mapGpsText.textContent = 'GPS Ref (Jaipur)';
        updateMapGpsDot();
      },
      { timeout: 8000, enableHighAccuracy: true }
    );
  }
}

function updateMapGpsDot() {
  if (!state.map) return;

  if (state.mapEngine === 'leaflet') {
    if (state.gpsMarker) state.map.removeLayer(state.gpsMarker);
    const gpsIcon = L.divIcon({
      className: 'gps-dot-icon',
      html: `<div style="width:18px;height:18px;background:#0284C7;border:3px solid #FFFFFF;border-radius:50%;box-shadow:0 0 0 6px rgba(2,132,199,0.35);"></div>`,
      iconSize: [18, 18],
      iconAnchor: [9, 9]
    });
    state.gpsMarker = L.marker([state.gps.lat, state.gps.lng], { icon: gpsIcon }).addTo(state.map);

  } else if (state.mapEngine === 'maplibre') {
    if (state.gpsMarker) state.gpsMarker.remove();
    const gpsElem = document.createElement('div');
    gpsElem.className = 'gps-live-dot-marker';
    gpsElem.innerHTML = `<div style="width: 18px; height: 18px; background: #0284C7; border: 3px solid #FFFFFF; border-radius: 50%; box-shadow: 0 0 0 6px rgba(2, 132, 199, 0.35);"></div>`;

    state.gpsMarker = new maplibregl.Marker({ element: gpsElem })
      .setLngLat([state.gps.lng, state.gps.lat])
      .addTo(state.map);
  }
}

// ============================================================================
// 4. SMART ITINERARY PLANNER & DAY REGENERATION
// ============================================================================
async function handlePlannerSubmit(e) {
  e.preventDefault();
  const form = el('#planner-form');
  if (!form) return;

  const startLocation = el('#planner-start')?.value || 'Delhi';
  const destination = el('#planner-dest')?.value || 'jaipur';
  const days = parseInt(el('#planner-days')?.value || '3', 10);
  const group = el('#planner-group')?.value || 'Couple';
  const budget = parseInt(el('#planner-budget-num')?.value || '28000', 10);
  const stayPreference = el('#planner-stay-pref')?.value || 'Heritage Haveli & Boutique Resorts';
  const transportMode = el('#planner-transport-pref')?.value || 'Private AC Cab / Chauffeur';
  const pace = el('#planner-pace')?.value || 'Balanced';
  const accessibility = el('#planner-access')?.value || 'Standard Mobility';
  const includeNearby = el('#include-nearby-toggle')?.checked || false;
  
  const activeRadiusChip = el('.dist-chip.active');
  const nearbyRadiusKm = activeRadiusChip ? parseInt(activeRadiusChip.dataset.km, 10) : 50;

  // Collect checked interests
  const interests = [];
  els('input[name="interests"]:checked').forEach(cb => interests.push(cb.value));

  const payload = {
    startLocation,
    destination,
    days,
    group,
    budget,
    stayPreference,
    transportMode,
    pace,
    accessibility,
    includeNearby,
    nearbyRadiusKm,
    interests: interests.length > 0 ? interests : ['Heritage', 'Food', 'Culture']
  };

  const submitBtn = el('#planner-submit-btn');
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '⚙️ Generating Authentic Plan...';
  }

  try {
    const res = await fetch('/api/itinerary', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!res.ok) throw new Error('Planner API error');
    const itineraryData = await res.json();
    state.itinerary = itineraryData;
    state.selectedDestination = destination;

    renderGeneratedItinerary(itineraryData);

    // Also update POIs on map for this destination
    await loadPOIs(destination);

    // Pan map to destination coordinates
    const destObj = state.destinations.find(d => d.id === destination);
    if (destObj && state.map) {
      state.map.flyTo({
        center: [destObj.coordinates.lng, destObj.coordinates.lat],
        zoom: 12.5,
        speed: 1.2
      });
    }

    // Scroll smoothly to results
    el('#itinerary-result-wrap')?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  } catch (err) {
    console.error('Error generating itinerary:', err);
    alert('Could not generate itinerary. Please try again.');
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = '✨ Generate Smart Itinerary';
    }
  }
}

function renderGeneratedItinerary(data) {
  const wrap = el('#itinerary-result-wrap');
  if (!wrap) return;

  wrap.classList.remove('hidden');

  // Summary Banner
  el('#itin-title').textContent = data.title || `${data.days}-Day Journey`;
  el('#itin-dest-meta').textContent = `${data.destinationName} · Optimized for ${data.group} · ${data.pace} Pacing`;
  el('#itin-stat-cost').textContent = `₹${(data.estimatedTotalCost || 24000).toLocaleString()}`;
  el('#itin-stat-stay').textContent = data.stayPreference ? data.stayPreference.split('&')[0] : 'Heritage';
  el('#itin-stat-trans').textContent = data.transportMode ? data.transportMode.split('/')[0] : 'Cab';

  // Days Grid
  const daysContainer = el('#itin-days-grid');
  if (!daysContainer) return;

  daysContainer.innerHTML = data.dailyPlan.map(day => `
    <div class="day-card glass-panel" id="day-card-${day.dayNumber}">
      <div>
        <span class="day-badge">Day ${day.dayNumber}</span>
        <h4>${day.dayTitle}</h4>

        <ul class="activities-timeline">
          ${day.activities.map(act => `
            <li class="activity-item">
              <span class="act-time">${act.time}</span>
              <div class="act-content">
                <strong>${act.activity}</strong>
                <small>${act.location} · ~${act.duration}</small>
              </div>
            </li>
          `).join('')}
        </ul>

        ${day.nearbyExcursion ? `
          <div class="day-nearby-box">
            <strong>🚗 Circuit Excursion (${day.nearbyExcursion.distanceKm} km)</strong>
            <p style="font-size: 0.8rem; margin: 2px 0 0;">${day.nearbyExcursion.name} — ${day.nearbyExcursion.highlights.join(', ')}</p>
          </div>
        ` : ''}

        <div class="day-stay-box">
          <small>Recommended Stay</small>
          <strong>🏨 ${day.recommendedStay || 'Samode Haveli'}</strong>
        </div>
      </div>

      <div>
        <div class="day-cost-breakdown">
          <span>Est. Day Budget:</span>
          <strong>₹${(day.dayCostEstimate || 4500).toLocaleString()}</strong>
        </div>

        <div class="day-card-footer">
          <button class="button button-sm button-secondary full-width" onclick="regenerateSingleDay(${day.dayNumber})">
            🔄 Regenerate Day
          </button>
          <button class="button button-sm button-primary" onclick="focusDayOnMap('${day.activities[0]?.location || state.selectedDestination}')">
            🗺️ Map
          </button>
        </div>
      </div>
    </div>
  `).join('');
}

async function regenerateSingleDay(dayNumber) {
  const card = el(`#day-card-${dayNumber}`);
  if (card) {
    card.style.opacity = '0.5';
    card.style.pointerEvents = 'none';
  }

  try {
    const res = await fetch('/api/itinerary/regenerate-day', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        dayNumber,
        destination: state.selectedDestination,
        interests: ['Heritage', 'Food', 'Culture'],
        pace: 'Balanced',
        budget: 25000
      })
    });

    if (!res.ok) throw new Error('Failed to regenerate day');
    const newDay = await res.json();

    // Replace in state
    if (state.itinerary && state.itinerary.dailyPlan) {
      const idx = state.itinerary.dailyPlan.findIndex(d => d.dayNumber === dayNumber);
      if (idx !== -1) {
        state.itinerary.dailyPlan[idx] = newDay;
        renderGeneratedItinerary(state.itinerary);
      }
    }
  } catch (err) {
    console.error('Day regeneration error:', err);
    alert('Could not swap activities for this day.');
    if (card) {
      card.style.opacity = '1';
      card.style.pointerEvents = 'auto';
    }
  }
}

function focusDayOnMap(locationName) {
  const mapSec = el('#map');
  if (mapSec) {
    mapSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  const match = state.pois.find(p => p.name.toLowerCase().includes(locationName.toLowerCase()));
  if (match && state.map) {
    state.map.flyTo({
      center: [match.coordinates.lng, match.coordinates.lat],
      zoom: 14.5,
      speed: 1.2
    });
  }
}

function saveCurrentItinerary() {
  if (!state.itinerary) return;
  const saved = JSON.parse(localStorage.getItem('bharatYatraSavedTrips') || '[]');
  saved.push({
    id: `TRIP-${Date.now()}`,
    savedAt: new Date().toISOString(),
    ...state.itinerary
  });
  localStorage.setItem('bharatYatraSavedTrips', JSON.stringify(saved));
  updateSavedTripsCount();
  alert('✅ Trip successfully saved to offline storage! View anytime from "Saved Trips".');
}

function updateSavedTripsCount() {
  const saved = JSON.parse(localStorage.getItem('bharatYatraSavedTrips') || '[]');
  const countBadge = el('#saved-trips-count');
  if (countBadge) countBadge.textContent = saved.length;
}

function openSavedTripsDrawer() {
  const drawer = el('#saved-trips-drawer');
  const body = el('#saved-trips-body');
  if (!drawer || !body) return;

  const saved = JSON.parse(localStorage.getItem('bharatYatraSavedTrips') || '[]');
  if (saved.length === 0) {
    body.innerHTML = `<p class="empty-state-text">No trips saved yet. Generate a journey in the Smart Planner and click "Save Trip" to access it offline.</p>`;
  } else {
    body.innerHTML = saved.map((t, idx) => `
      <div style="background: var(--ivory-warm); padding: 18px; border-radius: var(--radius-md); margin-bottom: 14px; border: 1px solid var(--border-subtle);">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
          <strong style="color: var(--forest); font-size: 1.05rem;">${t.title}</strong>
          <span style="font-size: 0.72rem; color: var(--text-muted);">${new Date(t.savedAt).toLocaleDateString()}</span>
        </div>
        <p style="font-size: 0.85rem; color: var(--text-secondary); margin-bottom: 10px;">
          ${t.destinationName} · ${t.days} Days · Est. ₹${(t.estimatedTotalCost || 0).toLocaleString()}
        </p>
        <div style="display: flex; gap: 8px;">
          <button class="button button-sm button-primary" onclick="loadSavedTripByIndex(${idx})">Load Trip</button>
          <button class="button button-sm button-secondary" onclick="deleteSavedTripByIndex(${idx})">Delete</button>
        </div>
      </div>
    `).join('');
  }

  drawer.classList.remove('hidden');
}

function closeSavedTripsDrawer() {
  el('#saved-trips-drawer')?.classList.add('hidden');
}

function loadSavedTripByIndex(idx) {
  const saved = JSON.parse(localStorage.getItem('bharatYatraSavedTrips') || '[]');
  if (saved[idx]) {
    state.itinerary = saved[idx];
    renderGeneratedItinerary(saved[idx]);
    closeSavedTripsDrawer();
    el('#itinerary-result-wrap')?.scrollIntoView({ behavior: 'smooth' });
  }
}

function deleteSavedTripByIndex(idx) {
  const saved = JSON.parse(localStorage.getItem('bharatYatraSavedTrips') || '[]');
  saved.splice(idx, 1);
  localStorage.setItem('bharatYatraSavedTrips', JSON.stringify(saved));
  updateSavedTripsCount();
  openSavedTripsDrawer();
}

// ============================================================================
// 5. PLACES WORTH THE JOURNEY (12 Destinations + Season Shuffle)
// ============================================================================
async function loadDestinations() {
  try {
    const res = await fetch('/api/destinations');
    if (!res.ok) return;
    state.destinations = await res.json();
    renderDestinations(state.destinations);
  } catch (err) {
    console.error('Failed to load destinations:', err);
  }
}

function renderDestinations(list) {
  const grid = el('#destinations-grid');
  if (!grid) return;

  const currentMonthNum = new Date().getMonth() + 1;

  if (!list || list.length === 0) {
    grid.innerHTML = `
      <div style="grid-column: 1 / -1; padding: 48px 24px; text-align: center; background: #ffffff; border-radius: 16px; border: 1px dashed var(--border-subtle);">
        <p style="color: var(--text-muted); font-size: 1rem; margin: 0;">No destinations found matching this filter.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = list.map(d => {
    const isBestNow = d.bestMonths && d.bestMonths.includes(currentMonthNum);
    const imageUrl = d.image || d.imageUrl || 'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1200&q=80';
    const highlights = d.highlights || [];

    return `
      <article class="dest-card" data-id="${d.id}">
        <div class="dest-bg-img" style="background-image: url('${imageUrl}');" role="img" aria-label="${d.name}, ${d.state}"></div>
        <div class="dest-dark-overlay"></div>
        <div class="dest-card-content">
          <div class="dest-badge-row">
            <span class="dest-category-pill">${d.category || 'Curated'}</span>
            <span class="dest-season-pill">🗓️ ${d.best || d.season || 'Oct–Mar'}</span>
            ${isBestNow ? `<span class="dest-best-now-badge">✨ Best this month</span>` : ''}
          </div>
          <div class="dest-location-meta">
            <span class="dest-state-tag">📍 ${d.state}</span>
          </div>
          <h3 class="dest-card-title">${d.name}</h3>
          <p class="dest-card-desc">${d.description}</p>
          
          ${highlights.length > 0 ? `
            <div class="dest-highlights-preview">
              <span class="dest-highlights-label">Key Landmarks:</span>
              <div class="dest-highlights-chips">
                ${highlights.slice(0, 3).map(h => `<span class="dest-highlight-chip">✦ ${h}</span>`).join('')}
                ${highlights.length > 3 ? `<span class="dest-highlight-chip more">+${highlights.length - 3}</span>` : ''}
              </div>
            </div>
          ` : ''}

          <div class="dest-card-bottom">
            <div class="dest-price-tag">
              <span class="dest-price-prefix">From </span>
              <strong>₹${(d.price || d.pricePerDay || 3200).toLocaleString()}</strong>
              <span class="dest-price-unit">/day</span>
            </div>
            <div class="dest-card-actions">
              <button type="button" class="button button-sm button-secondary" onclick="openDestinationModal('${d.id}')" title="Explore locations & attractions in ${d.name}">
                👁️ Explore
              </button>
              <button type="button" class="button button-sm button-gold" onclick="loadDestinationIntoPlanner('${d.id}')">
                Plan Trip →
              </button>
            </div>
          </div>
        </div>
      </article>
    `;
  }).join('');
}

function filterDestinations(category) {
  els('.dest-filter-btn').forEach(b => b.classList.remove('active'));
  const activeBtn = el(`.dest-filter-btn[data-cat="${category}"], .dest-filter-btn[data-filter="${category}"]`);
  if (activeBtn) activeBtn.classList.add('active');

  const banner = el('#season-banner');
  if (banner) banner.classList.add('hidden');

  if (category === 'all' || !category) {
    renderDestinations(state.destinations);
  } else if (category === 'best_now' || category === 'best-this-month') {
    const currentMonthNum = new Date().getMonth() + 1;
    const filtered = state.destinations.filter(d => d.bestMonths && d.bestMonths.includes(currentMonthNum));
    renderDestinations(filtered);
  } else {
    const filtered = state.destinations.filter(d => 
      (d.category && d.category.toLowerCase() === category.toLowerCase()) || 
      (d.tags && d.tags.includes(category.toLowerCase()))
    );
    renderDestinations(filtered);
  }
}

function shuffleSeasonalDestinations() {
  const banner = el('#season-banner');
  const bannerText = el('#season-banner-text');
  const currentMonthNum = new Date().getMonth() + 1;
  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const currentMonthName = monthNames[currentMonthNum - 1];

  if (banner && bannerText) {
    banner.classList.remove('hidden');
    bannerText.textContent = `Displaying India's prime circuits tailored for ${currentMonthName} weather and festival seasons.`;
  }

  // Sort: prime months first, then others
  const sorted = [...state.destinations].sort((a, b) => {
    const aMatch = a.bestMonths && a.bestMonths.includes(currentMonthNum) ? 1 : 0;
    const bMatch = b.bestMonths && b.bestMonths.includes(currentMonthNum) ? 1 : 0;
    return bMatch - aMatch;
  });

  renderDestinations(sorted);
}

function loadDestinationIntoPlanner(destId) {
  const destSelect = el('#planner-dest');
  if (destSelect) destSelect.value = destId;

  const plannerSec = el('#planner');
  if (plannerSec) plannerSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function openDestinationModal(destId) {
  const dest = state.destinations.find(d => d.id === destId || d.name.toLowerCase() === destId.toLowerCase()) || state.destinations[0];
  if (!dest) return;

  const modal = el('#dest-detail-modal');
  const banner = el('#dest-modal-banner');
  const bannerContent = el('#dest-modal-banner-content');
  const modalBody = el('#dest-modal-body');
  if (!modal || !banner || !bannerContent || !modalBody) return;

  const imgUrl = dest.image || dest.imageUrl;
  banner.style.backgroundImage = `url('${imgUrl}')`;

  bannerContent.innerHTML = `
    <div class="dest-modal-badges">
      <span class="pill-badge pill-gold">${dest.category || 'Heritage'}</span>
      <span class="pill-badge pill-glass">📍 ${dest.state}, India</span>
      <span class="pill-badge pill-glass">🗓️ Best Season: ${dest.best || dest.season}</span>
    </div>
    <h2 class="dest-modal-title">${dest.name}</h2>
    <p class="dest-modal-subtitle">${dest.description}</p>
  `;

  modalBody.innerHTML = `
    <div class="dest-modal-sections">
      <!-- 1. Iconic Locations & Sightseeing Highlights -->
      <div class="dest-modal-section">
        <h4 class="dest-section-heading">📍 Iconic Locations & Sightseeing Highlights in ${dest.name}</h4>
        <div class="dest-modal-highlights-grid">
          ${(dest.highlights || []).map((h, i) => `
            <div class="dest-highlight-card">
              <span class="highlight-num">${i + 1}</span>
              <div>
                <strong>${h}</strong>
                <small>Verified Landmark · Tourist Corridor</small>
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- 2. Nearby Excursions & Day Trips -->
      ${dest.nearbyPlaces && dest.nearbyPlaces.length > 0 ? `
        <div class="dest-modal-section">
          <h4 class="dest-section-heading">🚗 Nearby Excursions & Scenic Corridors</h4>
          <div class="dest-nearby-grid">
            ${dest.nearbyPlaces.map(np => `
              <div class="dest-nearby-card">
                <div class="dest-nearby-header">
                  <strong>${np.name}</strong>
                  <span class="pill-badge pill-gold" style="font-size: 0.72rem;">${np.distanceKm} km</span>
                </div>
                <div class="dest-nearby-meta">
                  <span>⏱️ ${np.time} drive</span>
                  <span>🏷️ ${np.type}</span>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}

      <!-- 3. Stays & Food Specialties -->
      <div class="dest-modal-section-split">
        <!-- Stays -->
        ${dest.stays && dest.stays.length > 0 ? `
          <div class="dest-modal-subcol">
            <h4 class="dest-section-heading">🏨 Curated Stays</h4>
            <div class="dest-stays-list">
              ${dest.stays.map(s => `
                <div class="dest-stay-item">
                  <div>
                    <strong>${s.name}</strong>
                    <small>${s.type}</small>
                  </div>
                  <div style="text-align: right;">
                    <div style="color: var(--gold); font-size: 0.85rem; font-weight: 700;">★ ${s.rating || 4.8}</div>
                    <small style="color: var(--forest); font-weight: 700;">₹${s.price.toLocaleString()}/nt</small>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <!-- Food Specialties -->
        ${dest.foodSpecialties && dest.foodSpecialties.length > 0 ? `
          <div class="dest-modal-subcol">
            <h4 class="dest-section-heading">🍲 Regional Food Specialties</h4>
            <ul class="dest-food-list">
              ${dest.foodSpecialties.map(f => `
                <li>
                  <span class="food-bullet">✦</span>
                  <span>${f}</span>
                </li>
              `).join('')}
            </ul>
          </div>
        ` : ''}
      </div>

      <!-- 4. Tourist Safety Desk -->
      ${dest.emergencyServices ? `
        <div class="dest-modal-safety-box">
          <div class="safety-box-header">
            <span style="font-size: 1.3rem;">🛡️</span>
            <div>
              <strong>24x7 Tourist Police & Safety Corridor in ${dest.name}</strong>
              <small>Police: ${dest.emergencyServices.touristPolice || 'National 112 Active'} · Hospital: ${dest.emergencyServices.hospital || 'District Trauma Center'}</small>
            </div>
          </div>
          <button type="button" class="button button-sm button-secondary" onclick="closeDestinationModal(); openSosModal('tab-services');">
            View Local Emergency Desks →
          </button>
        </div>
      ` : ''}

      <!-- Action Footer -->
      <div class="dest-modal-footer">
        <div class="dest-footer-price">
          Estimated Daily Budget: <strong>₹${(dest.price || 3500).toLocaleString()}/day</strong>
        </div>
        <div style="display: flex; gap: 10px; flex-wrap: wrap;">
          <button type="button" class="button button-secondary" onclick="closeDestinationModal()">Close</button>
          <button type="button" class="button button-gold" onclick="closeDestinationModal(); loadDestinationIntoPlanner('${dest.id}')">
            ✨ Build Itinerary for ${dest.name} →
          </button>
        </div>
      </div>
    </div>
  `;

  modal.classList.remove('hidden');
}

function closeDestinationModal() {
  el('#dest-detail-modal')?.classList.add('hidden');
}

// ============================================================================
// 6. LIVE VERIFIED LOCAL GUIDES
// ============================================================================
async function loadGuides(city = 'all') {
  try {
    const url = city === 'all' ? '/api/guides' : `/api/guides?city=${city}`;
    const res = await fetch(url);
    if (!res.ok) return;
    state.guides = await res.json();
    renderGuides(state.guides);
  } catch (err) {
    console.error('Failed to load guides:', err);
  }
}

function renderGuides(list) {
  const grid = el('#guides-grid');
  if (!grid) return;

  grid.innerHTML = list.map(g => `
    <article class="guide-card glass-panel">
      <div>
        <div class="guide-top">
          <div class="guide-avatar-wrap">
            <img class="guide-avatar" src="${g.photoUrl}" alt="${g.name}" loading="lazy">
            <span class="guide-status-dot ${g.available ? '' : 'guide-status-busy'}"></span>
          </div>
          <div class="guide-meta">
            <h4>${g.name}</h4>
            <div class="guide-verified-badge">
              <span>🛡️ MoT Badge: ${g.licenseNumber}</span>
            </div>
            <div class="guide-rating">★ ${g.rating} (${g.reviewCount} verified tours)</div>
          </div>
        </div>

        <div class="guide-specialty">${g.specialty}</div>
        <p class="guide-bio">${g.bio}</p>

        <div class="guide-meeting-area">
          📍 Broad Hub: <strong>${g.meetingArea}</strong>
          <div style="font-size: 0.72rem; color: var(--text-muted); margin-top: 2px;">Languages: ${g.languages.join(', ')}</div>
        </div>
      </div>

      <div class="guide-card-footer">
        <div class="guide-rate">
          <strong>₹${g.hourlyRate.toLocaleString()}</strong> / day
        </div>
        <div class="guide-actions">
          <button class="button button-sm button-gold" onclick="openGuideBookingModal('${g.id}')">
            Request Booking
          </button>
        </div>
      </div>
    </article>
  `).join('');
}

function openGuideBookingModal(guideId) {
  const guide = state.guides.find(g => g.id === guideId);
  if (!guide) return;

  const header = el('#guide-modal-profile-header');
  if (header) {
    header.innerHTML = `
      <img src="${guide.photoUrl}" style="width: 50px; height: 50px; border-radius: 50%; object-fit: cover;">
      <div>
        <h4 style="margin: 0; font-size: 1.1rem; color: var(--forest);">${guide.name}</h4>
        <small style="color: var(--text-muted);">${guide.city} · License: ${guide.licenseNumber}</small>
      </div>
    `;
  }

  // Pre-fill date to tomorrow
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const dateInput = el('#guide-book-date');
  if (dateInput) dateInput.value = tomorrow.toISOString().split('T')[0];

  el('#guide-booking-modal')?.classList.remove('hidden');
}

function closeGuideBookingModal() {
  el('#guide-booking-modal')?.classList.add('hidden');
}

function handleGuideBookingSubmit(e) {
  e.preventDefault();
  alert('🎉 Guide Booking Request Sent! The verified guide will confirm your slot via SMS/WhatsApp within 30 minutes.');
  closeGuideBookingModal();
}

// ============================================================================
// 7. MULTI-CITY ROUTE PLANNER & DETOUR CALCULATOR
// ============================================================================
// ============================================================================
// 7. MULTI-CITY ROUTE PLANNER & DETOUR CALCULATOR
// ============================================================================
function loadRoutePreset(presetKey) {
  if (presetKey === 'western' || presetKey === 'nh48') {
    state.routeStops = [
      { name: 'Ahmedabad', lat: 23.0225, lng: 72.5714 },
      { name: 'Vadodara', lat: 22.3072, lng: 73.1812 },
      { name: 'Surat', lat: 21.1702, lng: 72.8311 },
      { name: 'Mumbai', lat: 19.0760, lng: 72.8777 },
      { name: 'Pune', lat: 18.5204, lng: 73.8567 }
    ];
  } else if (presetKey === 'golden-triangle' || presetKey === 'golden') {
    state.routeStops = [
      { name: 'Delhi', lat: 28.6139, lng: 77.2090 },
      { name: 'Agra', lat: 27.1767, lng: 78.0081 },
      { name: 'Fatehpur Sikri', lat: 27.0945, lng: 77.6679 },
      { name: 'Jaipur', lat: 26.9124, lng: 75.7873 }
    ];
  } else if (presetKey === 'southern-spice' || presetKey === 'kerala') {
    state.routeStops = [
      { name: 'Bengaluru', lat: 12.9716, lng: 77.5946 },
      { name: 'Mysuru', lat: 12.2958, lng: 76.6394 },
      { name: 'Coorg', lat: 12.3375, lng: 75.8069 },
      { name: 'Wayanad', lat: 11.6854, lng: 76.1320 },
      { name: 'Munnar', lat: 10.0889, lng: 77.0595 },
      { name: 'Kochi', lat: 9.9312, lng: 76.2673 }
    ];
  }
  renderRouteStopsList();
  calculateMultiCityRoute();
}

function renderRouteStopsList() {
  const list = el('#route-stops-list');
  if (!list) return;

  if (state.routeStops.length === 0) {
    list.innerHTML = `
      <div style="padding: 16px; font-size: 0.85rem; color: var(--text-muted); text-align: center; background: #ffffff; border-radius: 8px; border: 1px dashed var(--border-subtle);">
        No waypoints in your corridor. Type a city above or choose a preset circuit to start planning.
      </div>
    `;
    return;
  }

  list.innerHTML = state.routeStops.map((stop, idx) => `
    <div class="stop-item" style="display: flex; justify-content: space-between; align-items: center; padding: 10px 14px; margin-bottom: 8px; background: #ffffff; border: 1px solid var(--border-subtle); border-radius: 8px;">
      <div class="stop-info" style="display: flex; align-items: center; gap: 10px;">
        <span class="stop-num" style="width: 24px; height: 24px; background: var(--forest); color: #fff; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 0.76rem; font-weight: 700;">${idx + 1}</span>
        <span style="font-weight: 600; color: var(--forest);">${stop.name}</span>
      </div>
      <button type="button" class="stop-delete-btn" onclick="removeRouteStop(${idx})" title="Remove ${stop.name}" style="background: none; border: none; color: var(--red); cursor: pointer; font-weight: 700; font-size: 1.1rem; padding: 2px 6px;">✕</button>
    </div>
  `).join('');
}

async function addStopToRoute() {
  const input = el('#new-stop-input') || el('#add-stop-input');
  if (!input || !input.value.trim()) return;

  const cityName = input.value.trim();
  input.value = '';

  const addBtn = el('#add-stop-btn');
  if (addBtn) {
    addBtn.textContent = 'Locating...';
    addBtn.disabled = true;
  }

  try {
    const res = await fetch(`/api/geocode?q=${encodeURIComponent(cityName)}`);
    const loc = await res.json();
    state.routeStops.push({
      name: loc.name || cityName,
      lat: loc.lat,
      lng: loc.lng
    });
  } catch (e) {
    state.routeStops.push({
      name: cityName,
      lat: 20.5937,
      lng: 78.9629
    });
  } finally {
    if (addBtn) {
      addBtn.textContent = '＋ Add Stop';
      addBtn.disabled = false;
    }
  }

  renderRouteStopsList();
  calculateMultiCityRoute();
}

function removeRouteStop(index) {
  state.routeStops.splice(index, 1);
  renderRouteStopsList();
  calculateMultiCityRoute();
}

function clearAllRouteStops() {
  state.routeStops = [];
  renderRouteStopsList();
  calculateMultiCityRoute();
}

async function addDetourToRoute(stopName) {
  try {
    const res = await fetch(`/api/geocode?q=${encodeURIComponent(stopName)}`);
    const loc = await res.json();
    state.routeStops.push({
      name: loc.name || stopName,
      lat: loc.lat,
      lng: loc.lng
    });
  } catch (e) {
    state.routeStops.push({
      name: stopName,
      lat: 20.5937,
      lng: 78.9629
    });
  }
  renderRouteStopsList();
  calculateMultiCityRoute();
}

async function calculateMultiCityRoute() {
  renderRouteStopsList();

  const distEl = el('#route-total-km') || el('#metric-total-dist');
  const hrsEl = el('#route-total-hrs') || el('#metric-total-time');
  const stopsEl = el('#route-total-stops') || el('#metric-total-stops');
  const daysEl = el('#route-recommended-days') || el('#metric-total-days');
  const segContainer = el('#route-segments-list') || el('#route-segments-container');
  const detContainer = el('#detour-results-grid');

  // Handle case with fewer than 2 stops
  if (state.routeStops.length < 2) {
    if (distEl) distEl.textContent = '0 km';
    if (hrsEl) hrsEl.textContent = '0 hrs';
    if (stopsEl) stopsEl.textContent = `${state.routeStops.length} ${state.routeStops.length === 1 ? 'City' : 'Cities'}`;
    if (daysEl) daysEl.textContent = state.routeStops.length === 1 ? '1 Day' : '0 Days';

    if (segContainer) {
      segContainer.innerHTML = `
        <div style="padding: 24px; text-align: center; color: var(--text-muted); background: #ffffff; border-radius: 12px; border: 1px dashed var(--border-subtle); margin-top: 10px;">
          <h4 style="font-size: 0.95rem; color: var(--forest); margin-bottom: 6px;">Add at least 2 waypoints</h4>
          <p style="font-size: 0.84rem; margin: 0;">Type an origin and destination (or select a preset circuit) to calculate continuous highway corridors, driving times, and tolls.</p>
        </div>
      `;
    }

    if (detContainer) {
      detContainer.innerHTML = `<p style="grid-column: 1 / -1; padding: 24px; text-align: center; color: var(--text-muted);">Add at least 2 route waypoints to view highway detour recommendations.</p>`;
    }

    // Clear map route line
    if (state.mapEngine === 'leaflet' && state.routePolyline) {
      state.map.removeLayer(state.routePolyline);
      state.routePolyline = null;
    } else if (state.mapEngine === 'maplibre' && state.map && state.map.getSource('route-line-source')) {
      state.map.getSource('route-line-source').setData({ type: 'FeatureCollection', features: [] });
    }

    return;
  }

  const stopPayload = state.routeStops.map(s => ({ name: s.name, lat: s.lat, lng: s.lng }));
  const mode = el('#route-mode-select')?.value || 'car';
  const pref = el('#route-pref-select')?.value || 'scenic';

  const recalcBtn = el('#recalc-route-btn') || el('#calc-route-btn');
  if (recalcBtn) {
    recalcBtn.textContent = 'Calculating Route...';
    recalcBtn.disabled = true;
  }

  try {
    const res = await fetch('/api/routes/plan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        stops: stopPayload,
        preferredTransport: mode,
        routePreference: pref,
        maxDetourKm: state.activeDetourRadius
      })
    });

    if (!res.ok) throw new Error('Route calculation failed');
    const data = await res.json();
    state.routePlan = data;

    // Update Route Summary Metrics
    if (distEl) distEl.textContent = `${data.totalDistanceKm} km`;
    if (hrsEl) hrsEl.textContent = `${data.totalDurationHours || data.totalDrivingHours} hrs`;
    if (stopsEl) stopsEl.textContent = `${data.totalStops || state.routeStops.length} Cities`;
    if (daysEl) daysEl.textContent = `${data.recommendedDays} Days`;

    // Render Segments
    renderRouteSegments(data.segments);

    // Render Detours
    filterDetourResults();

    // Draw high-resolution road route on map
    drawRouteLineOnMap(data.stops, data.geometry);

  } catch (err) {
    console.error('Failed to calculate route:', err);
  } finally {
    if (recalcBtn) {
      recalcBtn.textContent = 'Recalculate Route';
      recalcBtn.disabled = false;
    }
  }
}

function renderRouteSegments(segments) {
  const container = el('#route-segments-list') || el('#route-segments-container');
  if (!container || !segments) return;

  container.innerHTML = segments.map((seg, idx) => `
    <div class="segment-card" style="padding: 16px; margin-bottom: 12px; border-radius: 12px; border: 1px solid var(--border-subtle); background: #ffffff;">
      <div class="segment-card-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
        <strong style="font-size: 0.96rem; color: var(--forest);">Leg ${idx + 1}: ${seg.from} → ${seg.to}</strong>
        <span class="pill-badge pill-gold" style="font-size: 0.74rem;">${seg.highway || seg.highwayName}</span>
      </div>
      <div class="segment-card-meta" style="display: flex; gap: 14px; flex-wrap: wrap; font-size: 0.86rem; color: var(--text-secondary); margin-bottom: 8px;">
        <span>🛣️ <strong>${seg.distanceKm} km</strong></span>
        <span>⏱️ <strong>${seg.durationHours || seg.drivingTimeHours} hrs</strong></span>
        <span>🏷️ Toll: <strong>₹${seg.tollEstimate}</strong></span>
      </div>
      <div style="font-size: 0.8rem; color: var(--text-secondary); background: var(--ivory-warm); padding: 8px 12px; border-radius: 8px;">
        <strong>Recommended Stopover:</strong> ${seg.stopoverRecommendation || `${seg.from} Food Plaza & EV Bay`}
      </div>
    </div>
  `).join('');
}

function drawRouteLineOnMap(stops, geometry) {
  if (!state.map) return;

  // Extract polyline points
  let latLngs = [];
  let geojson = null;

  if (geometry && geometry.coordinates && geometry.coordinates.length > 0) {
    latLngs = geometry.coordinates.map(c => [c[1], c[0]]);
    geojson = geometry;
  } else if (stops && stops.length >= 2) {
    latLngs = stops.map(s => [s.coordinates.lat, s.coordinates.lng]);
    geojson = {
      type: 'LineString',
      coordinates: stops.map(s => [s.coordinates.lng, s.coordinates.lat])
    };
  }

  if (latLngs.length < 2) return;

  if (state.mapEngine === 'leaflet') {
    if (state.routePolyline) state.map.removeLayer(state.routePolyline);
    state.routePolyline = L.polyline(latLngs, {
      color: '#D85C3F',
      weight: 5,
      opacity: 0.92
    }).addTo(state.map);
    state.map.fitBounds(state.routePolyline.getBounds(), { padding: [40, 40] });
    return;
  }

  if (state.mapEngine === 'maplibre') {
    if (state.map.getSource('route-line-source')) {
      state.map.getSource('route-line-source').setData(geojson);
    } else {
      state.map.addSource('route-line-source', {
        type: 'geojson',
        data: geojson
      });

      state.map.addLayer({
        id: 'route-line-layer',
        type: 'line',
        source: 'route-line-source',
        layout: {
          'line-join': 'round',
          'line-cap': 'round'
        },
        paint: {
          'line-color': '#D85C3F',
          'line-width': 4.5
        }
      });
    }

    const bounds = latLngs.reduce((b, coord) => b.extend([coord[1], coord[0]]), new maplibregl.LngLatBounds([latLngs[0][1], latLngs[0][0]], [latLngs[0][1], latLngs[0][0]]));
    state.map.fitBounds(bounds, { padding: 50, maxZoom: 13 });
  }
}


function renderDetourCards(detours) {
  const container = el('#detour-results-grid');
  if (!container) return;

  if (!detours || detours.length === 0) {
    container.innerHTML = `<p style="grid-column: 1 / -1; padding: 24px; text-align: center; color: var(--text-muted);">No highway detours matching active filters within ${state.activeDetourRadius} km limit.</p>`;
    return;
  }

  container.innerHTML = detours.map(d => `
    <div class="detour-card" style="padding: 16px; border-radius: 12px; border: 1px solid var(--border-subtle); background: #ffffff; display: flex; flex-direction: column; justify-content: space-between;">
      <div>
        <div class="detour-card-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
          <span class="pill-badge pill-gold" style="font-size: 0.72rem; text-transform: uppercase;">${d.category}</span>
          <span style="font-size: 0.76rem; font-weight: 700; color: var(--terracotta);">⚡ ${d.detourKm || 2} km Detour</span>
        </div>
        <h4 style="font-size: 0.98rem; color: var(--forest); margin-bottom: 4px;">${d.name}</h4>
        <p style="font-size: 0.82rem; color: var(--text-muted);">${d.highwayExit ? `Exit: ${d.highwayExit}` : d.address || 'Near Highway Corridor'}</p>
      </div>
      <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 14px;">
        <span style="font-size: 0.8rem; color: #2E7D32; font-weight: 600;">● Open 24x7</span>
        <button type="button" class="button button-sm button-secondary" onclick="addDetourToRoute('${d.name}')">
          ＋ Add Stop
        </button>
      </div>
    </div>
  `).join('');
}

function filterDetourResults() {
  if (!state.routePlan || !state.routePlan.detourPointsOfInterest) return;

  let list = state.routePlan.detourPointsOfInterest;
  if (state.activeDetourFilter !== 'all') {
    list = list.filter(d => d.category.toLowerCase().includes(state.activeDetourFilter.toLowerCase()) || state.activeDetourFilter.toLowerCase().includes(d.category.toLowerCase()));
  }
  list = list.filter(d => (d.detourKm || 2) <= state.activeDetourRadius);
  renderDetourCards(list);
}


// ============================================================================
// 8. TOURIST SAFETY HUB, EMERGENCY SOS & ERSS 112 SIMULATOR
// ============================================================================
function openSosModal(tabId = 'tab-trigger') {
  el('#sos-modal')?.classList.remove('hidden');
  switchSosTab(tabId);
  detectGPSLocation();
}

function closeSosModal() {
  el('#sos-modal')?.classList.add('hidden');
}

function switchSosTab(tabId) {
  els('.tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tabId);
  });
  els('.tab-pane').forEach(pane => {
    pane.classList.toggle('hidden', pane.id !== tabId);
    pane.classList.toggle('active', pane.id === tabId);
  });
}

function startSosCountdown() {
  const triggerBtn = el('#main-sos-trigger');
  const countWrap = el('#countdown-wrap');
  const countNum = el('#countdown-number');
  const countActions = el('#countdown-actions');

  if (triggerBtn) triggerBtn.classList.add('hidden');
  if (countWrap) countWrap.classList.remove('hidden');
  if (countActions) countActions.classList.remove('hidden');

  state.emergency.countdown = 3;
  if (countNum) countNum.textContent = state.emergency.countdown;

  clearInterval(state.emergency.timer);
  state.emergency.timer = setInterval(() => {
    state.emergency.countdown -= 1;
    if (countNum) countNum.textContent = state.emergency.countdown;

    if (state.emergency.countdown <= 0) {
      clearInterval(state.emergency.timer);
      triggerInstantSosDispatch();
    }
  }, 1000);
}

function cancelSosCountdown() {
  clearInterval(state.emergency.timer);
  const triggerBtn = el('#main-sos-trigger');
  const countWrap = el('#countdown-wrap');
  const countActions = el('#countdown-actions');

  if (triggerBtn) triggerBtn.classList.remove('hidden');
  if (countWrap) countWrap.classList.add('hidden');
  if (countActions) countActions.classList.add('hidden');
}

async function triggerInstantSosDispatch() {
  cancelSosCountdown();

  const travelerName = el('#pass-name')?.value || 'Aarav Sharma';
  const icePhone = el('#pass-ice-phone')?.value || '+91 98765 43210';

  const payload = {
    emergencyType: state.emergency.type,
    latitude: state.gps.lat,
    longitude: state.gps.lng,
    accuracy: state.gps.accuracy,
    travelerName,
    iceContacts: [icePhone]
  };

  try {
    const res = await fetch('/api/sos/trigger', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!res.ok) throw new Error('SOS Dispatch failed');
    const incident = await res.json();
    state.emergency.incidentId = incident.incidentId;

    renderActiveIncidentPanel(incident);

    // Automatically trigger audio deterrent siren for high safety
    startAudioSiren();

  } catch (err) {
    console.error('SOS Trigger Error:', err);
    alert('Simulated offline dispatch recorded. Please dial 112 directly.');
  }
}

function renderActiveIncidentPanel(incident) {
  const panel = el('#active-incident-panel');
  if (!panel) return;

  panel.classList.remove('hidden');

  el('#incident-id-badge').textContent = incident.incidentId;
  el('#inc-unit').textContent = incident.assignedUnit?.name || 'Tourist Police Rapid Unit #14';
  el('#inc-eta').textContent = `${incident.assignedUnit?.etaMinutes || 4} Minutes`;
  el('#inc-hospital').textContent = incident.nearbyMedicalFacility?.name || 'District Apex Hospital';
  el('#inc-status').textContent = incident.status.toUpperCase();
  el('#inc-message').textContent = incident.dispatchMessage || 'Unit en route with GPS telemetry.';

  const progressBar = el('#inc-progress-bar');
  if (progressBar) progressBar.style.width = '45%';
}

function resolveActiveIncident() {
  state.emergency.incidentId = null;
  el('#active-incident-panel')?.classList.add('hidden');
  stopAudioSiren();
  alert('Incident marked resolved and closed. Safe travels in India! 🇮🇳');
}

// ============================================================================
// 9. WEB AUDIO API SIREN & SCREEN STROBE
// ============================================================================
function toggleAudioSiren() {
  if (state.siren.isPlaying) {
    stopAudioSiren();
  } else {
    startAudioSiren();
  }
}

function startAudioSiren() {
  try {
    if (!state.siren.ctx) {
      state.siren.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (state.siren.ctx.state === 'suspended') {
      state.siren.ctx.resume();
    }

    state.siren.osc = state.siren.ctx.createOscillator();
    state.siren.gain = state.siren.ctx.createGain();

    state.siren.osc.type = 'sawtooth';
    state.siren.gain.gain.setValueAtTime(0.3, state.siren.ctx.currentTime);

    state.siren.osc.connect(state.siren.gain);
    state.siren.gain.connect(state.siren.ctx.destination);

    let high = false;
    state.siren.osc.frequency.setValueAtTime(650, state.siren.ctx.currentTime);
    state.siren.osc.start();

    state.siren.interval = setInterval(() => {
      high = !high;
      const freq = high ? 950 : 650;
      if (state.siren.osc && state.siren.ctx) {
        state.siren.osc.frequency.exponentialRampToValueAtTime(freq, state.siren.ctx.currentTime + 0.15);
      }
    }, 280);

    state.siren.isPlaying = true;
    updateSirenUI(true);

  } catch (e) {
    console.warn('Web Audio API not allowed or supported:', e);
  }
}

function stopAudioSiren() {
  if (state.siren.interval) clearInterval(state.siren.interval);
  if (state.siren.osc) {
    try {
      state.siren.osc.stop();
      state.siren.osc.disconnect();
    } catch (e) {}
    state.siren.osc = null;
  }
  state.siren.isPlaying = false;
  updateSirenUI(false);
}

function updateSirenUI(active) {
  const label = el('#quick-siren-label');
  const mainBtn = el('#siren-toggle-main');

  if (label) label.textContent = active ? 'Stop Siren' : 'Sound Siren';
  if (mainBtn) mainBtn.textContent = active ? '⏹ Stop Audio Siren' : '▶ Start Audio Siren';
}

function toggleScreenStrobe() {
  const strobe = el('#strobe-overlay');
  if (strobe) strobe.classList.toggle('hidden');
}

// ============================================================================
// 10. WHATSAPP / SMS DISTRESS COMPOSER
// ============================================================================
function composeWhatsAppDistress() {
  const name = el('#pass-name')?.value || 'Aarav Sharma';
  const lat = state.gps.lat;
  const lng = state.gps.lng;
  const mapUrl = `https://maps.google.com/?q=${lat},${lng}`;

  const message = `🚨 EMERGENCY SOS DISTRESS ALERT from ${name}!\n` +
    `I require urgent emergency assistance in India.\n\n` +
    `📍 Live GPS Location:\n${mapUrl}\n\n` +
    `Nearest Landmark/City: ${state.selectedDestination.toUpperCase()}\n` +
    `Emergency Numbers: All Emergency 112 | Tourist Helpline 1363`;

  const encoded = encodeURIComponent(message);
  window.open(`https://api.whatsapp.com/send?text=${encoded}`, '_blank');
}

// ============================================================================
// 11. OFFLINE SAFETY PASS STORAGE & DIRECTORY
// ============================================================================
// 11. OFFLINE SAFETY PASS STORAGE & DIRECTORY
// ============================================================================
function saveSafetyPass() {
  const pass = {
    name: el('#pass-name')?.value || '',
    nationality: el('#pass-nationality')?.value || '',
    blood: el('#pass-blood')?.value || 'O+',
    icePhone: el('#pass-ice-phone')?.value || '',
    icePhone2: el('#pass-ice-phone-2')?.value || '',
    passport: el('#pass-passport')?.value || '',
    hotel: el('#pass-hotel')?.value || '',
    insurance: el('#pass-insurance')?.value || '',
    notes: el('#pass-notes')?.value || ''
  };

  localStorage.setItem('bharatYatraSafetyPass', JSON.stringify(pass));
  alert('💾 Official Tourist Safety Pass saved securely to device for offline access!');
}

function restoreSavedPass() {
  const saved = localStorage.getItem('bharatYatraSafetyPass');
  if (!saved) return;

  try {
    const pass = JSON.parse(saved);
    if (el('#pass-name')) el('#pass-name').value = pass.name || '';
    if (el('#pass-nationality')) el('#pass-nationality').value = pass.nationality || '';
    if (el('#pass-blood')) el('#pass-blood').value = pass.blood || 'O+';
    if (el('#pass-ice-phone')) el('#pass-ice-phone').value = pass.icePhone || '';
    if (el('#pass-ice-phone-2')) el('#pass-ice-phone-2').value = pass.icePhone2 || '';
    if (el('#pass-passport')) el('#pass-passport').value = pass.passport || '';
    if (el('#pass-hotel')) el('#pass-hotel').value = pass.hotel || '';
    if (el('#pass-insurance')) el('#pass-insurance').value = pass.insurance || '';
    if (el('#pass-notes')) el('#pass-notes').value = pass.notes || '';
  } catch (e) {
    console.error('Error restoring safety pass:', e);
  }
}

async function loadEmergencyServices() {
  try {
    const res = await fetch('/api/sos/services');
    if (!res.ok) return;
    const data = await res.json();

    // Render National Helplines
    const helplineGrid = el('#national-helplines-grid');
    if (helplineGrid && data.nationalHelplines) {
      helplineGrid.innerHTML = data.nationalHelplines.map(h => `
        <div class="helpline-card">
          <div class="helpline-info">
            <small>${h.name}</small>
            <strong>${h.number}</strong>
          </div>
          <a class="helpline-call-btn" href="tel:${h.number}">Call</a>
        </div>
      `).join('');
    }

    // Render Embassies
    const embassiesList = el('#embassies-list-container');
    if (embassiesList && data.embassies) {
      embassiesList.innerHTML = data.embassies.map(emb => `
        <div class="embassy-card">
          <div class="embassy-info">
            <strong>${emb.country} Embassy</strong>
            <small>📍 ${emb.address}</small>
          </div>
          <a class="button button-sm button-secondary" href="tel:${emb.phone}">
            📞 ${emb.phone}
          </a>
        </div>
      `).join('');
    }

    // Render default local contacts
    renderLocalEmergencyContacts('jaipur');

  } catch (e) {
    console.error('Failed to load emergency directory:', e);
  }
}

async function renderLocalEmergencyContacts(city) {
  const container = el('#local-directory-content');
  if (!container) return;

  try {
    const res = await fetch(`/api/sos/services?city=${city}`);
    if (!res.ok) return;
    const data = await res.json();

    const local = data.localDirectory;
    if (!local) return;

    container.innerHTML = `
      <h4 class="local-dir-title">Regional Emergency Units in ${city.toUpperCase()}</h4>
      <div class="local-dir-items">
        <div class="local-dir-card">
          <small>👮 Tourist Police Station</small>
          <strong>${local.touristPoliceStation?.name || 'Central Tourist Police Hub'}</strong>
          <span style="font-size: 0.76rem; color: var(--text-muted);">${local.touristPoliceStation?.phone || '0141-2601234'}</span>
        </div>
        <div class="local-dir-card">
          <small>🏥 Trauma Apex Hospital</small>
          <strong>${local.apexHospital?.name || 'SMS Medical College Hospital'}</strong>
          <span style="font-size: 0.76rem; color: var(--text-muted);">${local.apexHospital?.emergencyPhone || '0141-2518200'}</span>
        </div>
        <div class="local-dir-card">
          <small>🚑 24x7 Ambulance Depot</small>
          <strong>${local.ambulanceDepot?.name || 'City Rapid Ambulance Service'}</strong>
          <span style="font-size: 0.76rem; color: var(--text-muted);">Dial 108</span>
        </div>
        <div class="local-dir-card">
          <small>💊 All-Night Pharmacy</small>
          <strong>${local.allNightPharmacy?.name || 'Apollo 24x7 Chemist'}</strong>
          <span style="font-size: 0.76rem; color: var(--text-muted);">${local.allNightPharmacy?.address || 'City Center'}</span>
        </div>
      </div>
    `;
  } catch (e) {
    console.error('Failed to load regional directory:', e);
  }
}

// Safety Check-in Timer
function startSafetyCheckinTimer(minutes) {
  if (state.checkin.timer) clearInterval(state.checkin.timer);
  state.checkin.remainingSeconds = minutes * 60;

  const display = el('#checkin-timer-display');
  if (display) display.textContent = `Active: ${minutes} min remaining`;

  state.checkin.timer = setInterval(() => {
    state.checkin.remainingSeconds -= 1;
    const mins = Math.floor(state.checkin.remainingSeconds / 60);
    const secs = state.checkin.remainingSeconds % 60;

    if (display) {
      display.textContent = `Active: ${mins}m ${secs < 10 ? '0' : ''}${secs}s remaining`;
    }

    if (state.checkin.remainingSeconds <= 0) {
      clearInterval(state.checkin.timer);
      if (display) display.textContent = 'Timer Expired — Please Confirm Safety!';
      alert('⏱️ Safety Check-in Timer Expired! Please confirm you are safe, or tap to broadcast your live GPS location.');
    }
  }, 1000);
}

// ============================================================================
// 12. SIH JUDGE EVALUATION QUICK-TEST SCENARIOS
// ============================================================================
async function runTestScenario(scenarioKey) {
  if (scenarioKey === 'jaipur-medical' || scenarioKey === 'jaipur') {
    if (el('#planner-dest')) el('#planner-dest').value = 'jaipur';
    if (el('#planner-days')) el('#planner-days').value = '3';
    if (el('#planner-days-val')) el('#planner-days-val').textContent = '3 Days';
    if (el('#planner-group')) el('#planner-group').value = 'Family with Kids';
    if (el('#planner-budget-num')) el('#planner-budget-num').value = '32000';
    if (el('#include-nearby-toggle')) el('#include-nearby-toggle').checked = true;
    if (el('#nearby-radius-chips')) el('#nearby-radius-chips').style.display = 'flex';
    handlePlannerSubmit(new Event('submit'));

  } else if (scenarioKey === 'leh-stranded') {
    openSosModal('tab-trigger');
    const chip = el('.cat-chip[data-type="STRANDED"]');
    if (chip) chip.click();

  } else if (scenarioKey === 'goa-safety') {
    openSosModal('tab-trigger');
    const chip = el('.cat-chip[data-type="WOMEN_SAFETY"]');
    if (chip) chip.click();

  } else if (scenarioKey === 'western-corridor' || scenarioKey === 'corridor') {
    loadRoutePreset('nh48');
    el('#multi-city-route')?.scrollIntoView({ behavior: 'smooth' });

  } else if (scenarioKey === 'season-shuffle') {
    shuffleSeasonalDestinations();
    el('#destinations')?.scrollIntoView({ behavior: 'smooth' });

  } else if (scenarioKey === 'varanasi') {
    if (el('#planner-dest')) el('#planner-dest').value = 'varanasi';
    if (el('#planner-days')) el('#planner-days').value = '2';
    if (el('#planner-days-val')) el('#planner-days-val').textContent = '2 Days';
    if (el('#planner-group')) el('#planner-group').value = 'Solo Traveler';
    if (el('#planner-budget-num')) el('#planner-budget-num').value = '14000';
    if (el('#include-nearby-toggle')) el('#include-nearby-toggle').checked = true;
    if (el('#nearby-radius-chips')) el('#nearby-radius-chips').style.display = 'flex';
    handlePlannerSubmit(new Event('submit'));

  } else if (scenarioKey === 'sos') {
    openSosModal('tab-trigger');
  }
}


function resetApplicationState() {
  localStorage.removeItem('bharatYatraSavedTrips');
  updateSavedTripsCount();
  window.location.reload();
}

