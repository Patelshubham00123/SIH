# Bharat Yatra — Smart India Tourism Assistant
### Smart India Hackathon (SIH) · Problem Statement 26204

> **"See India, your way."** — Plan meaningful, safe, and personalised journeys across India.

**Bharat Yatra** is a responsive, high-performance, full-stack tourism platform designed for domestic and international travelers. Built from the ground up for Smart India Hackathon Problem Statement 26204, it addresses the end-to-end traveler lifecycle through a structured 5-stage core journey:

$$\text{Stay} \longrightarrow \text{Plan} \longrightarrow \text{Travel} \longrightarrow \text{Explore} \longrightarrow \text{Stay Safe}$$

---

## 🎨 Design Direction: Modern Indian Editorial + Soft Glassmorphism

Bharat Yatra delivers a warm, trustworthy, and immersive visual aesthetic inspired by India’s cultural heritage and contemporary editorial design:

- **Curated Color Palette**:
  - 🌲 **Deep Forest Green** (`#102A22`): Authority, stability, and natural landscapes.
  - 📜 **Warm Ivory** (`#F8F3E8`): Heritage warmth and paper texture.
  - 🌟 **Saffron Gold** (`#E6A83A`): Warmth, hospitality, and royalty.
  - 🧱 **Terracotta** (`#D85C3F`): Architecture, clay pottery, and vibrant spice routes.
  - 🌿 **Sage Green** (`#BFD3C1`): Lush Western Ghats and tranquility.
  - 🚨 **Emergency Red** (`#D92D20`): High-contrast, unambiguous emergency indicators.
- **Editorial Typography**: *Playfair Display* & *DM Serif Display* for headings paired with *Plus Jakarta Sans* for clean, modern readability.
- **Glassmorphism Panels**: Soft frosted glass (`backdrop-filter: blur(16px); background: rgba(255, 255, 255, 0.78); border: 1px solid rgba(255, 255, 255, 0.45)`) used selectively for floating controls, planner cards, and map side panels.
- **Real Destination Photography**: High-resolution imagery with dark gradient overlays ensuring accessible contrast.

---

## 🌟 Core Features & Modules

### 1. 🧭 Smart Itinerary Generation & Day Regeneration Engine
- **Location-Correct Planning**: Generated itineraries are strictly grounded in authentic geographical boundaries (e.g., selecting Varanasi will never contaminate the schedule with Jaipur or Goa activities).
- **Comprehensive Preferences**: Start location/GPS, destination, group type (Solo, Couple, Family, Friends), budget tiers (Low, Medium, Premium), stay styles (Heritage Haveli, Eco-Resort, Homestay), transport modes, travel pacing (Relaxed, Balanced, Fast-Paced), and accessibility requirements.
- **Circuit Inclusions (10–100 km)**: Automatically integrates valid nearby circuit excursions (e.g., Sarnath for Varanasi, Samode for Jaipur).
- **Dynamic Single-Day Regeneration**: Travelers can swap activities for any single day without losing the rest of their custom itinerary via the `/api/itinerary/regenerate-day` endpoint.
- **Offline Storage & Printing**: Save custom journeys directly to `localStorage` or export as clean PDF/printouts.

### 2. 🔀 Places Worth the Journey & Season Shuffle
- **12 Curated Destinations**: Jaipur, Goa, Munnar, Varanasi, Leh-Ladakh, Hampi, Udaipur, Rishikesh, Amritsar, Darjeeling, Agra, and Andaman Islands.
- **Interactive Filtering**: Filter by category (*Heritage, Nature, Spiritual, Beach, Adventure, Best this month*).
- **Season Shuffle Algorithm**: Identifies the current calendar month and highlights destinations currently experiencing their peak weather, cultural festivals, or wildlife seasons.

### 3. 🛡️ Ministry-Verified Local Guides
- **Authentic Local Talent**: Verified guide profiles with Ministry of Tourism license numbers, user ratings, language proficiencies, transparent daily rates, and specialty focus (e.g., Vedic rituals, architecture, wildlife photography).
- **Privacy-Preserving Meeting Areas**: Displays broad meeting hubs (e.g., Dashashwamedh Ghat, Hawa Mahal gate) without broadcasting live GPS telemetry for guide and tourist safety.
- **Interactive Booking Request**: Integrated booking modal supporting custom dates, group sizes, and special requirements.

### 4. 🗺️ India Travel Navigator (MapLibre GL JS & OpenStreetMap)
- **Zero-API-Key GIS Architecture**: Powered by MapLibre GL JS and free OpenStreetMap / CartoDB Voyager tiles.
- **Multi-Category Points of Interest (POIs)**: Real-time map pins for Stays, Food & Dhabas, Attractions, Police, Hospitals, 24x7 Pharmacies, Transit Hubs, Petrol Pumps, EV Chargers, and Guide Meeting Hubs.
- **Live GPS Blue Dot**: Real-time geolocation with accuracy radius and 1-tap recenter/compass controls.
- **Interactive POI Side Panel & Radius Filtering**: Browse up to 15 nearby places within 1km, 3km, or 5km with opening hours and detour estimates.

### 5. 🛣️ Multi-City Highway Route & Detour Planner
- **Corridor Routing Engine**: Pre-loaded with popular circuits like the Western Express Corridor (**Ahmedabad → Vadodara → Surat → Mumbai → Pune / NH-48**), Golden Triangle, and Kerala Coastal Trail.
- **Interactive Stops Manager**: Add, reorder, or remove intermediate stops dynamically.
- **Route Metrics**: Calculates total corridor distance, driving duration, toll costs, and recommended travel days.
- **Near-Your-Route Detour Recommendations**: Recommends high-rated highway dhabas, heritage pitstops, EV fast chargers, and emergency trauma centers within 5km, 10km, or 20km of highway exits.

### 6. 🚨 Tourist Safety Hub & 112 ERSS Emergency Grid
- **1-Touch Tourist SOS Beacon**: 3-second abortable countdown with immediate emergency dispatch.
- **Simulated 112 ERSS Dispatch**: Generates trackable incident IDs (`SOS-2026-XXXX`) with assigned response units, live ETA counters, and designated apex hospitals.
- **Dual-Tone Audio Alarm Siren**: Pure browser-synthesized alternating audio siren (650Hz–950Hz) via the **Web Audio API** (no external audio files required).
- **Visual Screen Strobe Beacon**: Full-screen high-contrast flashing strobe for nighttime or zero-visibility search and rescue signaling.
- **WhatsApp & SMS Distress Composer**: Pre-formats an emergency distress message with live Google Maps coordinates and emergency helpline numbers.
- **Offline Tourist Safety Pass**: Local encrypted storage of blood group, passport/visa, ICE emergency phone numbers, travel insurance policy, and vital medical notes with a printable PDF format.
- **Safety Check-in Timer**: Set 30m, 1h, or 2h timers for solo walks or cab rides that prompt emergency confirmation upon expiry.
- **Diplomatic Embassies Directory**: 24x7 emergency contacts for foreign embassies in India.

---

## ⚡ SIH Judge Quick Evaluation Test Scenarios

The top evaluation bar includes 4 one-click test presets:

| Preset Button | Demonstrated Capability |
| :--- | :--- |
| **Scenario 1: Jaipur 3-Day Heritage & Food** | Location-correct itinerary with Samode excursion, budget breakdown, and day regeneration. |
| **Scenario 2: Varanasi Spiritual & Ghats** | Ganga Aarti, Sarnath excursion, boat trail, and authentic local street food planning. |
| **Scenario 3: NH-48 Highway Corridor** | Multi-stop highway routing from Ahmedabad to Pune with polyline visualization and detour recommendations. |
| **Scenario 4: SOS Emergency Beacon** | Complete 112 emergency simulation, audio siren, screen strobe, and offline safety pass record. |

---

## 💻 Tech Stack & Architecture

- **Backend**: Node.js (Built-in `http`, `fs`, `path`, `url` modules — zero external npm dependencies).
- **Frontend**: Vanilla JavaScript (ES6+), Semantic HTML5, CSS3 Custom Properties (Modern Indian Editorial Design System).
- **Map & GIS**: MapLibre GL JS v4.7.1, CartoDB Voyager Raster Tiles, OpenStreetMap Data.
- **Audio Synthesizer**: Web Audio API (`AudioContext`, `OscillatorNode`, `GainNode`).
- **Offline Storage**: HTML5 `localStorage` & CSS Print Stylesheet (`@media print`).

---

## 🚀 Running the Project Locally

### Prerequisites
- Node.js 18.0.0 or higher installed.

### Quick Start
1. Clone or open the repository folder:
   ```bash
   cd D:\sih-tourism-assistant
   ```
2. Start the local server:
   ```bash
   node server.js
   ```
3. Open your browser and navigate to:
   ```text
   http://localhost:3000
   ```

---

## 🔒 Safety & Simulation Notice
*This platform is an evaluated prototype for the Smart India Hackathon. All emergency numbers and emergency response workflows adhere to the Ministry of Home Affairs 112 ERSS guidelines and Ministry of Tourism protocols.*

#   S I H  
 #   S I H  
 