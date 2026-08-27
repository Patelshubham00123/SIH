const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');


const PORT = process.env.PORT || 3000;
const publicDir = path.join(__dirname, 'public');

// --- CURATED DESTINATIONS (12 Iconic Indian Regions) ---
const destinations = [
  {
    id: 'jaipur',
    name: 'Jaipur',
    state: 'Rajasthan',
    category: 'Heritage',
    price: 3500,
    best: 'October–March',
    bestMonths: [10, 11, 12, 1, 2, 3],
    image: 'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1200&q=80',
    description: 'The Pink City of majestic hilltop forts, astronomical wonders, ornate havelis, and vibrant craft bazaars.',
    tags: ['heritage', 'history', 'culture', 'shopping', 'food'],
    coordinates: { lat: 26.9124, lng: 75.7873 },
    highlights: ['Amber Palace', 'Hawa Mahal', 'City Palace', 'Jantar Mantar', 'Nahargarh Fort Sunset', 'Johari Bazaar'],
    nearbyPlaces: [
      { name: 'Amer & Jaigarh Forts', distanceKm: 11, type: 'Heritage', time: '25 min' },
      { name: 'Nahargarh Biological Park', distanceKm: 18, type: 'Wildlife & Nature', time: '35 min' },
      { name: 'Abhaneri Stepwell (Chand Baori)', distanceKm: 95, type: 'Architecture', time: '1 hr 45 min' },
      { name: 'Sariska Tiger Reserve', distanceKm: 110, type: 'Wildlife Safari', time: '2 hr 30 min' },
      { name: 'Sambhar Salt Lake', distanceKm: 80, type: 'Nature & Birds', time: '1 hr 40 min' }
    ],
    stays: [
      { name: 'Samode Haveli Boutique Stay', type: 'Heritage Haveli', price: 6500, rating: 4.8 },
      { name: 'Shahpura House Jaipur', type: 'Heritage Palace', price: 4200, rating: 4.7 },
      { name: 'Zostel Jaipur (Near Hawa Mahal)', type: 'Hostel & Social', price: 950, rating: 4.6 },
      { name: 'The Oberoi Rajvilas', type: 'Luxury Resort', price: 28000, rating: 4.9 }
    ],
    foodSpecialties: ['Dal Baati Churma at Laxmi Mishthan Bhandar', 'Pyaaz Kachori at Rawat Misthan', 'Lal Maas at Handi Restaurant'],
    emergencyServices: {
      touristPolice: 'Tourist Police Station, Hawa Mahal Rd (0141-2601934)',
      hospital: 'SMS Government Hospital & Trauma Centre (0141-2560291)',
      ambulance: '108 / 102',
      controlRoom: 'Jaipur Police Control Room: 0141-2388435 / 112',
      touristDesk: 'Rajasthan Tourism Reception Centre, Railway Station (0141-2200778)'
    }
  },
  {
    id: 'goa',
    name: 'Goa',
    state: 'Goa',
    category: 'Beach',
    price: 4500,
    best: 'November–February',
    bestMonths: [11, 12, 1, 2],
    image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80',
    description: 'Golden sun-kissed coastlines, UNESCO Latin quarters, spice plantations, dolphin cruises, and seafood shacks.',
    tags: ['beach', 'nature', 'adventure', 'food', 'nightlife'],
    coordinates: { lat: 15.2993, lng: 74.1240 },
    highlights: ['Palolem & Agonda Beaches', 'Fontainhas Latin Quarter', 'Basilica of Bom Jesus', 'Dudhsagar Waterfalls', 'Anjuna Flea Market'],
    nearbyPlaces: [
      { name: 'Dudhsagar Waterfalls Trek', distanceKm: 46, type: 'Nature & Adventure', time: '1 hr 20 min' },
      { name: 'Sahakari Spice Farm Ponda', distanceKm: 28, type: 'Agro-Tourism & Food', time: '45 min' },
      { name: 'Divar Island Village Trail', distanceKm: 12, type: 'Heritage & Cycling', time: '25 min' },
      { name: 'Dr. Salim Ali Bird Sanctuary', distanceKm: 15, type: 'Wildlife & Mangroves', time: '30 min' },
      { name: 'Cabo de Rama Fort & Cliff', distanceKm: 32, type: 'Scenic Coastal', time: '55 min' }
    ],
    stays: [
      { name: 'Panjim Heritage Inn Fontainhas', type: 'Boutique Heritage', price: 3800, rating: 4.7 },
      { name: 'Palolem Beachfront Eco Cottages', type: 'Homestay / Cottage', price: 2900, rating: 4.6 },
      { name: 'W Goa Vagator', type: 'Luxury Beachfront', price: 19500, rating: 4.8 },
      { name: 'The Hosteller Goa (Anjuna)', type: 'Hostel', price: 850, rating: 4.5 }
    ],
    foodSpecialties: ['Goan Fish Curry Thali at Ritz Classic', 'Prawn Balchão', 'Bebinca & Feni Tasting'],
    emergencyServices: {
      touristPolice: 'Goa Tourist Police Cell, Panaji (0832-2428970)',
      hospital: 'Goa Medical College Hospital, Bambolim (0832-2458700)',
      ambulance: '108',
      controlRoom: 'Coastal Police & Lifeguard Control: 112 / 1077',
      touristDesk: 'Goa Tourism Development Corp (GTDC) 24x7: 0832-2437777'
    }
  },
  {
    id: 'munnar',
    name: 'Munnar',
    state: 'Kerala',
    category: 'Nature',
    price: 3200,
    best: 'September–March',
    bestMonths: [9, 10, 11, 12, 1, 2, 3],
    image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80',
    description: 'Rolling emerald tea plantations, misty mountain valleys, endangered Nilgiri Tahr, and fragrant spice trails.',
    tags: ['nature', 'wildlife', 'adventure', 'spiritual'],
    coordinates: { lat: 10.0889, lng: 77.0595 },
    highlights: ['Eravikulam National Park', 'Mattupetty Dam & Lake', 'Tata Tea Museum', 'Top Station Panoramic View', 'Attukad Waterfalls'],
    nearbyPlaces: [
      { name: 'Marayoor Sandalwood Forest & Dolmens', distanceKm: 40, type: 'Heritage & Nature', time: '1 hr 15 min' },
      { name: 'Kolukkumalai Tea Estate (Highest in World)', distanceKm: 35, type: '4x4 Off-Road & Sunrise', time: '1 hr 30 min' },
      { name: 'Anamudi Peak Trek Viewpoint', distanceKm: 14, type: 'Nature & Trekking', time: '30 min' },
      { name: 'Kanthalloor Fruit Orchards', distanceKm: 48, type: 'Agro-Tourism', time: '1 hr 30 min' },
      { name: 'Chinnar Wildlife Sanctuary', distanceKm: 58, type: 'Wildlife & Safari', time: '1 hr 50 min' }
    ],
    stays: [
      { name: 'Windermere Estate Munnar', type: 'Plantation Retreat', price: 7200, rating: 4.8 },
      { name: 'Misty Mountain Resort', type: 'Hill View Resort', price: 3400, rating: 4.6 },
      { name: 'Green Spaces Eco Homestay', type: 'Eco Homestay', price: 2100, rating: 4.7 },
      { name: 'Blanket Hotel & Spa Munnar', type: 'Luxury Nature Stay', price: 11500, rating: 4.9 }
    ],
    foodSpecialties: ['Kerala Sadya on Banana Leaf', 'Appam with Vegetable Stew', 'Fresh Cardamom-Infused Chai'],
    emergencyServices: {
      touristPolice: 'Munnar Police Station & High Altitude Rescue (04865-230321)',
      hospital: 'Tata General Hospital Munnar (04865-230230)',
      ambulance: '108',
      controlRoom: 'Idukki Disaster Management Helpline: 1077 / 112',
      touristDesk: 'DTPC Tourism Information Center Old Munnar (04865-231516)'
    }
  },
  {
    id: 'varanasi',
    name: 'Varanasi',
    state: 'Uttar Pradesh',
    category: 'Spiritual',
    price: 2600,
    best: 'October–March',
    bestMonths: [10, 11, 12, 1, 2, 3],
    image: 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=1200&q=80',
    description: 'The ancient spiritual heart of India on the sacred Ganges, famous for atmospheric ghats, morning boat rides, and evening Ganga Aarti.',
    tags: ['spiritual', 'heritage', 'culture', 'food'],
    coordinates: { lat: 25.3176, lng: 82.9739 },
    highlights: ['Dashashwamedh Ghat Ganga Aarti', 'Kashi Vishwanath Corridor', 'Sunrise Boat Ride on River Ganga', 'Sarnath Buddhist Site', 'Assi Ghat Morning Yoga'],
    nearbyPlaces: [
      { name: 'Sarnath (Dhamek Stupa & Museum)', distanceKm: 10, type: 'Buddhist Heritage', time: '25 min' },
      { name: 'Ramnagar Fort & Museum', distanceKm: 14, type: 'Royal Heritage', time: '35 min' },
      { name: 'Chunar Fort on Ganges', distanceKm: 42, type: 'Historic Fortress', time: '1 hr 15 min' },
      { name: 'Vindhyachal Temple Complex', distanceKm: 70, type: 'Spiritual Pilgrimage', time: '1 hr 45 min' },
      { name: 'Lakhaniya Dari Waterfalls', distanceKm: 52, type: 'Nature & Treks', time: '1 hr 30 min' }
    ],
    stays: [
      { name: 'BrijRama Palace on Darbhanga Ghat', type: 'Heritage Riverfront', price: 14500, rating: 4.9 },
      { name: 'Ganges View Heritage Homestay Assi', type: 'Boutique Homestay', price: 3800, rating: 4.7 },
      { name: 'Moustache Hostel Varanasi', type: 'Hostel & Community', price: 750, rating: 4.5 },
      { name: 'Taj Nadesar Palace', type: 'Ultra Luxury Palace', price: 26000, rating: 4.9 }
    ],
    foodSpecialties: ['Banarasi Kachori Jalebi at Ram Bhandar', 'Blue Lassi near Manikarnika', 'Banarasi Paan', 'Malaiyo (Winter Saffron Milk Foam)'],
    emergencyServices: {
      touristPolice: 'Dashashwamedh Ghat Tourist Assistance Booth (0542-2508077)',
      hospital: 'Sir Sunderlal Hospital, BHU Trauma Centre (0542-2369550)',
      ambulance: '108 / 102',
      controlRoom: 'Varanasi Smart City 24x7 Control Desk: 0542-2720005 / 112',
      touristDesk: 'UP Tourism Office, Parade Kothi Cantt (0542-2206638)'
    }
  },
  {
    id: 'leh',
    name: 'Leh-Ladakh',
    state: 'Ladakh',
    category: 'Adventure',
    price: 5800,
    best: 'May–September',
    bestMonths: [5, 6, 7, 8, 9],
    image: 'https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=1200&q=80',
    description: 'High-altitude cold desert plateau of turquoise glacial lakes, ancient Tibetan monasteries, and exhilarating Himalayan mountain passes.',
    tags: ['adventure', 'nature', 'spiritual', 'wildlife'],
    coordinates: { lat: 34.1526, lng: 77.5771 },
    highlights: ['Pangong Tso Lake', 'Nubra Valley & Hunder Sand Dunes', 'Khardung La Pass (17,982 ft)', 'Thiksey Monastery', 'Magnetic Hill & Sangam'],
    nearbyPlaces: [
      { name: 'Thiksey & Hemis Monasteries', distanceKm: 22, type: 'Buddhist Monastic Life', time: '40 min' },
      { name: 'Nubra Valley via Khardung La', distanceKm: 125, type: 'High Mountain Valley', time: '4 hr 30 min' },
      { name: 'Pangong Tso Glacial Lake', distanceKm: 155, type: 'High Altitude Lake', time: '5 hr' },
      { name: 'Tso Moriri Ramsar Wetland', distanceKm: 210, type: 'Wildlife & Bird Sanctuary', time: '6 hr' },
      { name: 'Alchi Ancient Temple Complex (11th Century)', distanceKm: 66, type: 'UNESCO Heritage Art', time: '1 hr 45 min' }
    ],
    stays: [
      { name: 'The Grand Dragon Ladakh', type: 'Luxury Eco Hotel', price: 9500, rating: 4.8 },
      { name: 'Nimmu House Heritage Ladakhi Homestay', type: 'Eco Heritage Stay', price: 6200, rating: 4.9 },
      { name: 'Hunder Nubra Valley Organic Camps', type: 'Glamping / Tented Resort', price: 3800, rating: 4.6 },
      { name: 'Ree Yul Guesthouse Leh Bazaar', type: 'Budget Homestay', price: 1400, rating: 4.7 }
    ],
    foodSpecialties: ['Ladakhi Thukpa & Momos at Tibetan Kitchen', 'Butter Tea (Gur Gur Chai)', 'Tingmo & Yak Cheese'],
    emergencyServices: {
      touristPolice: 'Leh Tourist Police Station, Main Bazaar (01982-252018)',
      hospital: 'SNM District Hospital & Altitude Sickness Unit (01982-252012)',
      ambulance: '108 / 102',
      controlRoom: 'Ladakh Rescue Centre & Police Control: 01982-258880 / 112',
      touristDesk: 'Ladakh Tourism Office, TRC Leh (01982-252297)'
    }
  },
  {
    id: 'hampi',
    name: 'Hampi',
    state: 'Karnataka',
    category: 'Heritage',
    price: 2800,
    best: 'October–February',
    bestMonths: [10, 11, 12, 1, 2],
    image: 'https://images.unsplash.com/photo-1620766182966-c6eb5ed2b788?auto=format&fit=crop&w=1200&q=80',
    imageUrl: 'https://images.unsplash.com/photo-1620766182966-c6eb5ed2b788?auto=format&fit=crop&w=1200&q=80',
    description: 'UNESCO World Heritage boulder kingdom of the 14th-century Vijayanagara Empire, featuring magnificent stone chariots and temple complexes.',
    tags: ['heritage', 'history', 'spiritual', 'adventure'],
    coordinates: { lat: 15.3350, lng: 76.4600 },
    highlights: ['Virupaksha Temple', 'Vijaya Vittala Stone Chariot', 'Lotus Mahal & Elephant Stables', 'Matanga Hill Sunrise', 'Tungabhadra Coracle Ride'],
    nearbyPlaces: [
      { name: 'Anegundi Historic Village (Across River)', distanceKm: 5, type: 'Mythology & Village Life', time: '15 min coracle' },
      { name: 'Sanapur Lake & Cliff Jumps', distanceKm: 14, type: 'Nature & Bouldering', time: '30 min' },
      { name: 'Daroji Sloth Bear Sanctuary', distanceKm: 25, type: 'Wildlife Conservation', time: '45 min' },
      { name: 'Tungabhadra Dam & Gardens', distanceKm: 18, type: 'Scenic Reservoir', time: '35 min' },
      { name: 'Badami Rock-cut Caves', distanceKm: 138, type: 'Chalukya Heritage', time: '3 hr' }
    ],
    stays: [
      { name: 'Heritage Resort Hampi', type: 'Eco Heritage Resort', price: 6200, rating: 4.7 },
      { name: 'Kishkinda Heritage Resort Anegundi', type: 'Nature Resort', price: 3200, rating: 4.4 },
      { name: 'Rocky Guesthouse Hampi Bazaar', type: 'Budget Homestay', price: 1100, rating: 4.5 },
      { name: 'Evolve Back Kamalapura Palace', type: 'Luxury Royal Palace', price: 24000, rating: 4.9 }
    ],
    foodSpecialties: ['South Indian Thali at Mango Tree Restaurant', 'Paddu with Coconut Chutney', 'Traditional Filter Coffee'],
    emergencyServices: {
      touristPolice: 'Hampi Tourist Police Outpost, Kamalapura (08394-241244)',
      hospital: 'Government 100-Bed Hospital Hospet (08394-228333)',
      ambulance: '108',
      controlRoom: 'Vijayanagara District Emergency Operations: 1077 / 112',
      touristDesk: 'KSTDC Tourist Information Counter Hampi (08394-241339)'
    }
  },
  {
    id: 'udaipur',
    name: 'Udaipur',
    state: 'Rajasthan',
    category: 'Heritage',
    price: 4200,
    best: 'October–March',
    bestMonths: [10, 11, 12, 1, 2, 3],
    image: 'https://images.unsplash.com/photo-1597074866923-dc0589150358?auto=format&fit=crop&w=1200&q=80',
    description: 'The romantic City of Lakes, shimmering marble palaces, lush royal courtyards, and scenic sunset boat cruises on Lake Pichola.',
    tags: ['heritage', 'culture', 'food', 'shopping'],
    coordinates: { lat: 24.5854, lng: 73.7125 },
    highlights: ['City Palace Complex', 'Lake Pichola Sunset Cruise', 'Jag Mandir Island', 'Saheliyon-ki-Bari', 'Bagore Ki Haveli Dharohar Dance'],
    nearbyPlaces: [
      { name: 'Kumbhalgarh Fort (Great Wall of India)', distanceKm: 84, type: 'UNESCO Fortress', time: '2 hr' },
      { name: 'Ranakpur Jain Marble Temple', distanceKm: 92, type: 'Ancient Architecture', time: '2 hr 15 min' },
      { name: 'Sajjangarh Monsoon Palace', distanceKm: 11, type: 'Hilltop Sunset View', time: '25 min' },
      { name: 'Eklingji & Nagda Temples', distanceKm: 22, type: '10th Century Heritage', time: '35 min' },
      { name: 'Chittorgarh Fort', distanceKm: 115, type: 'Epic Rajput Citadel', time: '2 hr 20 min' }
    ],
    stays: [
      { name: 'Taj Lake Palace Pichola', type: 'Floating Marble Palace', price: 34000, rating: 4.9 },
      { name: 'Jagat Niwas Palace Hotel', type: 'Heritage Lakeside Haveli', price: 5800, rating: 4.8 },
      { name: 'Amet Haveli on Hanuman Ghat', type: 'Boutique Heritage', price: 4600, rating: 4.7 },
      { name: 'Moustache Udaipur Lakeside', type: 'Hostel', price: 900, rating: 4.5 }
    ],
    foodSpecialties: ['Gatte Ki Sabzi & Ker Sangri', 'Rajasthani Mirchi Vada', 'Rooftop dining with Lake Pichola illuminated view'],
    emergencyServices: {
      touristPolice: 'Udaipur Tourist Police Outpost, City Palace (0294-2410300)',
      hospital: 'MB Government Hospital Trauma Centre Udaipur (0294-2528811)',
      ambulance: '108 / 102',
      controlRoom: 'Udaipur District Police Control: 0294-2414600 / 112',
      touristDesk: 'RTDC Tourist Information Bureau, Fateh Memorial (0294-2411535)'
    }
  },
  {
    id: 'rishikesh',
    name: 'Rishikesh',
    state: 'Uttarakhand',
    category: 'Spiritual',
    price: 2400,
    best: 'September–April',
    bestMonths: [9, 10, 11, 12, 1, 2, 3, 4],
    image: 'https://images.unsplash.com/photo-1605649487212-47bdab064df7?auto=format&fit=crop&w=1200&q=80',
    description: 'The Yoga Capital of the World along the emerald Himalayan Ganges, renowned for ashrams, whitewater rafting, and bungee jumping.',
    tags: ['spiritual', 'adventure', 'nature', 'food'],
    coordinates: { lat: 30.0869, lng: 78.2676 },
    highlights: ['Parmarth Niketan Ganga Aarti', 'Triveni Ghat Maha Aarti', 'White Water River Rafting Grade III/IV', 'The Beatles Ashram (Chaurasi Kutia)', 'Laxman Jhula & Ram Jhula Walk'],
    nearbyPlaces: [
      { name: 'Shivpuri River Beach & Rafting Camp', distanceKm: 16, type: 'Adventure & Camps', time: '30 min' },
      { name: 'Kunjapuri Temple Sunrise Viewpoint', distanceKm: 28, type: 'Himalayan Panorama', time: '1 hr' },
      { name: 'Neer Garh Waterfalls Hike', distanceKm: 8, type: 'Nature Trek', time: '20 min' },
      { name: 'Rajaji National Park Chilla Gate', distanceKm: 24, type: 'Elephant & Leopard Safari', time: '45 min' },
      { name: 'Haridwar Har Ki Pauri', distanceKm: 28, type: 'Ancient Pilgrimage', time: '45 min' }
    ],
    stays: [
      { name: 'Ananda in the Himalayas', type: 'World-Renowned Wellness Retreat', price: 38000, rating: 4.9 },
      { name: 'Aloha on the Ganges', type: 'Riverfront Resort', price: 6800, rating: 4.7 },
      { name: 'Parmarth Niketan Ashram Stay', type: 'Traditional Yoga Ashram', price: 1200, rating: 4.6 },
      { name: 'Zostel Rishikesh (Tapovan)', type: 'Hostel & Cafe', price: 800, rating: 4.6 }
    ],
    foodSpecialties: ['Ayurvedic Satvik Thali at Chotiwala', 'Organic Herbal Smoothies at Beatles Cafe', 'Fresh Ginger Lemon Honey Tea'],
    emergencyServices: {
      touristPolice: 'Rishikesh Tourist Police Station, Muni Ki Reti (0135-2430260)',
      hospital: 'AIIMS Rishikesh Apex Trauma Centre (0135-2462940)',
      ambulance: '108',
      controlRoom: 'Uttarakhand State Disaster Helpline: 1070 / 112',
      touristDesk: 'GMVN Tourist Information Counter Muni Ki Reti (0135-2430799)'
    }
  },
  {
    id: 'amritsar',
    name: 'Amritsar',
    state: 'Punjab',
    category: 'Heritage',
    price: 2900,
    best: 'October–March',
    bestMonths: [10, 11, 12, 1, 2, 3],
    image: 'https://images.unsplash.com/photo-1514222134-b57cbb8ce073?auto=format&fit=crop&w=1200&q=80',
    description: 'Home to the magnificent Golden Temple (Harmandir Sahib), 24-hour Guru Ka Langar, historic Jallianwala Bagh, and vibrant Punjabi culture.',
    tags: ['heritage', 'spiritual', 'food', 'history'],
    coordinates: { lat: 31.6340, lng: 74.8723 },
    highlights: ['Sri Harmandir Sahib (Golden Temple)', 'World Largest Community Kitchen (Langar)', 'Attari-Wagah Border Beating Retreat Ceremony', 'Jallianwala Bagh Memorial', 'Partition Museum'],
    nearbyPlaces: [
      { name: 'Attari-Wagah Border Checkpost', distanceKm: 31, type: 'Patriotic Ceremony', time: '45 min' },
      { name: 'Gobindgarh Historic Fort & Light Show', distanceKm: 3, type: 'Sikh Military History', time: '10 min' },
      { name: 'Harike Wetland Bird Sanctuary', distanceKm: 65, type: 'Migratory Birds & Ramsar', time: '1 hr 20 min' },
      { name: 'Sadda Pind Cultural Village', distanceKm: 12, type: 'Punjabi Village Heritage', time: '25 min' },
      { name: 'Durgiana Tirath Temple', distanceKm: 2, type: 'Architectural Heritage', time: '10 min' }
    ],
    stays: [
      { name: 'Ranjit Svaasa Heritage Boutique Haveli', type: 'Heritage Spa Stay', price: 4900, rating: 4.7 },
      { name: 'Hyatt Regency Amritsar', type: 'Modern Luxury', price: 5800, rating: 4.8 },
      { name: 'Sanjhi Haveli Farmstay', type: 'Rural Farmstay', price: 2600, rating: 4.8 },
      { name: 'Golden Temple Serai (Pilgrim Stay)', type: 'Pilgrim Accommodation', price: 500, rating: 4.7 }
    ],
    foodSpecialties: ['Amritsari Kulcha with Chole at Kulcha Land', 'Maa Ki Dal & Lassi at Kesar Da Dhaba', 'Jalebi at Gurdas Ram Jalebiwala'],
    emergencyServices: {
      touristPolice: 'Amritsar Tourist Police Assistance Desk, Heritage Street (0183-2225550)',
      hospital: 'Guru Nanak Dev Government Hospital Trauma Centre (0183-2576020)',
      ambulance: '108',
      controlRoom: 'Amritsar City Police Control: 0183-2225501 / 112',
      touristDesk: 'Punjab Tourism Information Centre, Youth Hostel (0183-2231452)'
    }
  },
  {
    id: 'darjeeling',
    name: 'Darjeeling',
    state: 'West Bengal',
    category: 'Nature',
    price: 3300,
    best: 'March–May & October–December',
    bestMonths: [3, 4, 5, 10, 11, 12],
    image: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80',
    description: 'Queen of the Hills nestled beneath Mount Kangchenjunga, famous for UNESCO Toy Train, fragrant Muscatel tea estates, and colonial charm.',
    tags: ['nature', 'heritage', 'adventure', 'culture'],
    coordinates: { lat: 27.0410, lng: 88.2663 },
    highlights: ['Tiger Hill Kangchenjunga Sunrise', 'DHR UNESCO Toy Train Steam Joy Ride', 'Happy Valley Tea Estate Walk', 'Himalayan Mountaineering Institute (HMI)', 'Padmaja Naidu Himalayan Zoo (Red Pandas)'],
    nearbyPlaces: [
      { name: 'Tiger Hill Sunrise Observatory', distanceKm: 11, type: 'Himalayan Peak View', time: '35 min' },
      { name: 'Batasia Loop & War Memorial', distanceKm: 5, type: 'Toy Train Spiral & Garden', time: '15 min' },
      { name: 'Lamahatta Eco Pine Park', distanceKm: 23, type: 'Nature & Meditation', time: '50 min' },
      { name: 'Mirik Lake & Orange Orchards', distanceKm: 48, type: 'Scenic Lake Boating', time: '1 hr 45 min' },
      { name: 'Singalila National Park Trek', distanceKm: 34, type: 'Sandakphu Trek Base', time: '1 hr 30 min' }
    ],
    stays: [
      { name: 'Windamere Colonial Heritage Hotel', type: 'Colonial Heritage', price: 9200, rating: 4.8 },
      { name: 'Glenburn Tea Estate Bungalow', type: 'Ultra Luxury Tea Retreat', price: 28000, rating: 4.9 },
      { name: 'Cedar Inn Darjeeling', type: 'Mountain View Boutique', price: 4800, rating: 4.6 },
      { name: 'Hideout Travel Cafe & Hostel', type: 'Backpacker Eco Stay', price: 950, rating: 4.5 }
    ],
    foodSpecialties: ['Darjeeling First Flush Tea tasting', 'Steamed Tibetan Momo & Thukpa at Kunga', 'Breakfast with view at Keventers'],
    emergencyServices: {
      touristPolice: 'Darjeeling Tourist Police Assistance Booth, Mall Road (0354-2252111)',
      hospital: 'Darjeeling District Hospital & High Altitude Cell (0354-2254218)',
      ambulance: '108 / 102',
      controlRoom: 'Darjeeling District Emergency Operations: 0354-2255749 / 112',
      touristDesk: 'WBTDC Tourist Information Centre, Silver Fir Bhanu Sarani (0354-2254050)'
    }
  },
  {
    id: 'agra',
    name: 'Agra',
    state: 'Uttar Pradesh',
    category: 'Heritage',
    price: 3200,
    best: 'October–March',
    bestMonths: [10, 11, 12, 1, 2, 3],
    image: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1200&q=80',
    description: 'City of the iconic Taj Mahal, grand red-sandstone Agra Fort, and imperial Mughal architecture.',
    tags: ['heritage', 'history', 'culture', 'food'],
    coordinates: { lat: 27.1767, lng: 78.0081 },
    highlights: ['Taj Mahal Sunrise', 'Agra Fort Red Citadel', 'Mehtab Bagh Moonlight View', 'Fatehpur Sikri Royal Complex', 'Itmad-ud-Daulah (Baby Taj)'],
    nearbyPlaces: [
      { name: 'Fatehpur Sikri UNESCO City', distanceKm: 36, type: 'Mughal Imperial Heritage', time: '50 min' },
      { name: 'Keoladeo Ghana National Bird Park (Bharatpur)', distanceKm: 55, type: 'UNESCO Bird Sanctuary', time: '1 hr 15 min' },
      { name: 'Sur Sarovar Bird Sanctuary & Bear Rescue', distanceKm: 22, type: 'Wildlife Conservation', time: '35 min' },
      { name: 'Mathura & Vrindavan Heritage', distanceKm: 58, type: 'Spiritual Trail', time: '1 hr 10 min' }
    ],
    stays: [
      { name: 'The Oberoi Amarvilas (Taj View)', type: 'Luxury Palace', price: 32000, rating: 4.9 },
      { name: 'ITC Mughal Luxury Collection', type: 'Mughal Heritage', price: 6800, rating: 4.7 },
      { name: 'Coral Tree Heritage Homestay', type: 'Eco Homestay', price: 2800, rating: 4.8 },
      { name: 'Zostel Agra (Near Taj East Gate)', type: 'Hostel', price: 800, rating: 4.5 }
    ],
    foodSpecialties: ['Agra Petha at Panchhi Petha', 'Bedai with Aloo Sabzi and Jalebi', 'Mughlai Biryani at Pinch of Spice'],
    emergencyServices: {
      touristPolice: 'Taj Mahal Tourist Police Station, Tajganj (0562-2421204)',
      hospital: 'SN Medical College & Apex Trauma Centre Agra (0562-2260353)',
      ambulance: '108',
      controlRoom: 'Agra Police Control Room: 0562-2260001 / 112',
      touristDesk: 'UP Tourism Information Bureau, 64 Taj Road (0562-2226431)'
    }
  },
  {
    id: 'andaman',
    name: 'Andaman Islands',
    state: 'Andaman & Nicobar',
    category: 'Beach',
    price: 6500,
    best: 'October–May',
    bestMonths: [10, 11, 12, 1, 2, 3, 4, 5],
    image: 'https://images.unsplash.com/photo-1589330273594-fade1ee91647?auto=format&fit=crop&w=1200&q=80',
    description: 'Pristine turquoise waters, world-class coral scuba diving, bioluminescent beaches, and poignant colonial history.',
    tags: ['beach', 'nature', 'adventure', 'wildlife'],
    coordinates: { lat: 11.6234, lng: 92.7265 },
    highlights: ['Radhanagar Beach (Havelock)', 'Cellular Jail Light & Sound', 'Elephant Beach Coral Snorkelling', 'Neil Island Natural Bridge', 'Baratang Limestone Caves'],
    nearbyPlaces: [
      { name: 'Havelock Island (Swaraj Dweep)', distanceKm: 55, type: 'Scuba Diving & Beaches', time: '1 hr 30 min ferry' },
      { name: 'Neil Island (Shaheed Dweep)', distanceKm: 37, type: 'Eco Farming & Coral Reefs', time: '1 hr ferry' },
      { name: 'Baratang Island Mud Volcano & Mangroves', distanceKm: 100, type: 'Nature Wonder', time: '3 hr' },
      { name: 'Ross Island (Netaji Subhash Chandra Bose Dweep)', distanceKm: 3, type: 'Colonial Ruins', time: '15 min boat' }
    ],
    stays: [
      { name: 'Taj Exotica Resort & Spa Havelock', type: 'Luxury Beachfront', price: 29000, rating: 4.9 },
      { name: 'Barefoot at Havelock Eco Resort', type: 'Sustainable Rainforest Cottages', price: 8500, rating: 4.8 },
      { name: 'Symphony Samudra Port Blair', type: 'Eco Wellness Resort', price: 5400, rating: 4.6 },
      { name: 'Green Valley Homestay Port Blair', type: 'Local Homestay', price: 1800, rating: 4.6 }
    ],
    foodSpecialties: ['Grilled Andaman Red Snapper', 'Coconut Crab Curry', 'Fresh Tropical Fruit Bowls'],
    emergencyServices: {
      touristPolice: 'Port Blair Tourist Police Assistance Desk, Aberdeen Bazaar (03192-232100)',
      hospital: 'GB Pant Hospital Trauma Center Port Blair (03192-232102)',
      ambulance: '108 / 102',
      controlRoom: 'Coast Guard & Maritime Rescue Centre: 1554 / 112',
      touristDesk: 'Directorate of Tourism, Port Blair (03192-232694)'
    }
  }
];

// --- VERIFIED LOCAL GUIDES (Detailed Profiles) ---
const guides = [
  {
    id: 'g-jaipur-1',
    name: 'Ananya Sharma',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80',
    verified: true,
    badge: 'Ministry of Tourism Certified License #RJ-T-4891',
    rating: 4.92,
    reviewCount: 148,
    city: 'Jaipur',
    state: 'Rajasthan',
    languages: ['Hindi', 'English', 'French'],
    specialty: 'Rajput Architecture, Secret Fort Corridors & Craft Trails',
    pricePerDay: 2200,
    pricePerHour: 450,
    availability: 'Available now',
    broadMeetingArea: 'Amber Fort Courtyard Gate or Hawa Mahal Front Gate',
    bio: 'Post-graduate in Ancient Indian History with 8+ years guiding cultural travelers through the royal heritage of Jaipur and Shekhawati havelis.',
    yearsExperience: 8,
    toursCount: 620
  },
  {
    id: 'g-varanasi-1',
    name: 'Pandit Devendra Mishra',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
    verified: true,
    badge: 'UP Tourism Department Approved License #UP-VNS-1092',
    rating: 4.96,
    reviewCount: 230,
    city: 'Varanasi',
    state: 'Uttar Pradesh',
    languages: ['Hindi', 'English', 'Sanskrit', 'Italian'],
    specialty: 'Ancient Ghat Traditions, Vedic Philosophy & Silk Weaving Alleys',
    pricePerDay: 2000,
    pricePerHour: 400,
    availability: 'Available now',
    broadMeetingArea: 'Assi Ghat Steps or Kashi Vishwanath Gate 4',
    bio: 'Born into an ancient family of scholars in Varanasi. Specializes in morning boat heritage tours and decoding the spiritual geometry of the ghats.',
    yearsExperience: 12,
    toursCount: 1100
  },
  {
    id: 'g-munnar-1',
    name: 'Rahul Nair',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
    verified: true,
    badge: 'Kerala Tourism Accredited Eco Guide #KL-IDK-7712',
    rating: 4.88,
    reviewCount: 112,
    city: 'Munnar',
    state: 'Kerala',
    languages: ['Malayalam', 'English', 'Tamil', 'Hindi'],
    specialty: 'High-Altitude Tea Trails, Western Ghats Birding & Spice Ecology',
    pricePerDay: 2400,
    pricePerHour: 500,
    availability: 'Busy until 3:30 PM',
    broadMeetingArea: 'Old Munnar Town Clock Tower or Eravikulam Entry',
    bio: 'Certified wilderness first responder and naturalist with deep expertise in Western Ghats biodiversity and indigenous flora.',
    yearsExperience: 7,
    toursCount: 480
  },
  {
    id: 'g-leh-1',
    name: 'Tsering Dorje',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=300&q=80',
    verified: true,
    badge: 'Ladakh Autonomous Hill Development Council Certified #LA-LEH-304',
    rating: 4.95,
    reviewCount: 175,
    city: 'Leh-Ladakh',
    state: 'Ladakh',
    languages: ['Ladakhi', 'Hindi', 'English', 'German'],
    specialty: 'High-Pass Motorcycling, Buddhist Iconography & Nubra Stargazing',
    pricePerDay: 3000,
    pricePerHour: 600,
    availability: 'Available now',
    broadMeetingArea: 'Leh Main Bazaar Ecological Park Center',
    bio: 'High-altitude mountaineer with 10 years experience leading safe, acclimatized journeys across Khardung La, Pangong, and Zanskar.',
    yearsExperience: 10,
    toursCount: 540
  },
  {
    id: 'g-goa-1',
    name: 'Maria Fernandes',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
    verified: true,
    badge: 'Goa Tourism Official License #GA-PAN-8831',
    rating: 4.89,
    reviewCount: 96,
    city: 'Goa',
    state: 'Goa',
    languages: ['Konkani', 'English', 'Portuguese', 'Hindi'],
    specialty: 'Indo-Portuguese Architecture, Culinary Trails & Secret Islands',
    pricePerDay: 2500,
    pricePerHour: 500,
    availability: 'Available now',
    broadMeetingArea: 'Fontainhas Church Steps Panaji',
    bio: 'Architectural historian passionate about Portuguese heritage preservation, vintage bakery walks, and mangrove kayaking.',
    yearsExperience: 6,
    toursCount: 390
  },
  {
    id: 'g-hampi-1',
    name: 'Kavitha Rao',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=300&q=80',
    verified: true,
    badge: 'ASI & Karnataka Tourism Certified Guide #KA-HMP-512',
    rating: 4.93,
    reviewCount: 160,
    city: 'Hampi',
    state: 'Karnataka',
    languages: ['Kannada', 'Telugu', 'English', 'Hindi'],
    specialty: 'Vijayanagara Stone Inscriptions, Bouldering Trails & River Coracles',
    pricePerDay: 2100,
    pricePerHour: 450,
    availability: 'Available now',
    broadMeetingArea: 'Virupaksha Temple Main Gopuram',
    bio: 'Archaeology researcher specializing in medieval South Indian monuments, acoustic stone pillars, and sunset folklore walks.',
    yearsExperience: 9,
    toursCount: 710
  }
];

// --- POI DATABASE FOR MAP & DETOUR ROUTING ---
const pointsOfInterest = [
  // Jaipur POIs
  { id: 'poi-jp-1', name: 'Amber Palace & Jaigarh Link', category: 'attraction', lat: 26.9855, lng: 75.8513, city: 'Jaipur', rating: 4.8, openNow: true, address: 'Devisinghpura, Amer', phone: '0141-2530264', tag: 'UNESCO World Heritage' },
  { id: 'poi-jp-2', name: 'Hawa Mahal Palace of Winds', category: 'attraction', lat: 26.9239, lng: 75.8267, city: 'Jaipur', rating: 4.7, openNow: true, address: 'Badi Choupad, J.D.A. Market', phone: '0141-2618862', tag: 'Iconic Landmark' },
  { id: 'poi-jp-3', name: 'City Palace Complex & Museum', category: 'attraction', lat: 26.9258, lng: 75.8236, city: 'Jaipur', rating: 4.7, openNow: true, address: 'Tulsi Marg, Gangori Bazaar', phone: '0141-4088888', tag: 'Royal Museum' },
  { id: 'poi-jp-4', name: 'Rawat Mishthan Bhandar (Pyaaz Kachori)', category: 'restaurant', lat: 26.9213, lng: 75.7954, city: 'Jaipur', rating: 4.6, openNow: true, address: 'Station Rd, Sindhi Camp', phone: '0141-2367859', tag: 'Heritage Food' },
  { id: 'poi-jp-5', name: 'Laxmi Mishthan Bhandar (LMB)', category: 'restaurant', lat: 26.9200, lng: 75.8230, city: 'Jaipur', rating: 4.5, openNow: true, address: 'Johari Bazaar', phone: '0141-2565844', tag: 'Authentic Rajasthani' },
  { id: 'poi-jp-6', name: 'SMS Government Hospital Trauma Center', category: 'hospital', lat: 26.9022, lng: 75.8155, city: 'Jaipur', rating: 4.4, openNow: true, address: 'Jawahar Lal Nehru Marg', phone: '0141-2560291', tag: '24x7 Emergency Level 1' },
  { id: 'poi-jp-7', name: 'Jaipur Tourist Police Outpost', category: 'police', lat: 26.9235, lng: 75.8260, city: 'Jaipur', rating: 4.8, openNow: true, address: 'Hawa Mahal Road', phone: '0141-2601934', tag: 'Tourist Assistance 24x7' },
  { id: 'poi-jp-8', name: 'Jaipur Junction Railway Station', category: 'railway', lat: 26.9196, lng: 75.7878, city: 'Jaipur', rating: 4.3, openNow: true, address: 'Gopalbari', phone: '139', tag: 'Transit Hub' },
  { id: 'poi-jp-9', name: 'Indian Oil Green EV Fast Charging Station', category: 'ev_charging', lat: 26.9080, lng: 75.8010, city: 'Jaipur', rating: 4.5, openNow: true, address: 'MI Road', phone: '1800-2333-555', tag: '60kW CCS2 Fast Charger' },
  { id: 'poi-jp-10', name: 'Bharat Petroleum 24x7 Fuel & Air', category: 'petrol', lat: 26.9140, lng: 75.7950, city: 'Jaipur', rating: 4.6, openNow: true, address: 'Ajmer Road Flyover Base', phone: '0141-2223344', tag: '24x7 Petrol & Diesel' },

  // Varanasi POIs
  { id: 'poi-vn-1', name: 'Dashashwamedh Ghat & Evening Aarti', category: 'attraction', lat: 25.3075, lng: 83.0104, city: 'Varanasi', rating: 4.9, openNow: true, address: 'Dashashwamedh Ghat Rd', phone: '0542-2508077', tag: 'Spiritual Center' },
  { id: 'poi-vn-2', name: 'Kashi Vishwanath Corridor & Golden Temple', category: 'attraction', lat: 25.3109, lng: 83.0107, city: 'Varanasi', rating: 4.9, openNow: true, address: 'Lahori Tola', phone: '0542-2390555', tag: 'Sacred Shrine' },
  { id: 'poi-vn-3', name: 'Sarnath Dhamek Stupa & Deer Park', category: 'attraction', lat: 25.3811, lng: 83.0232, city: 'Varanasi', rating: 4.8, openNow: true, address: 'Sarnath Heritage Zone', phone: '0542-2595095', tag: 'UNESCO Heritage' },
  { id: 'poi-vn-4', name: 'Sir Sunderlal Hospital BHU Trauma Centre', category: 'hospital', lat: 25.2758, lng: 82.9995, city: 'Varanasi', rating: 4.6, openNow: true, address: 'BHU Campus, Lanka', phone: '0542-2369550', tag: 'Apex Trauma Unit' },
  { id: 'poi-vn-5', name: 'Varanasi Tourist Police Assistance Booth', category: 'police', lat: 25.3080, lng: 83.0090, city: 'Varanasi', rating: 4.7, openNow: true, address: 'Dashashwamedh Crossing', phone: '0542-2508077', tag: 'Tourist Desk 24x7' },
  { id: 'poi-vn-6', name: 'Banaras Junction (Varanasi Cantt)', category: 'railway', lat: 25.3283, lng: 82.9860, city: 'Varanasi', rating: 4.4, openNow: true, address: 'Cantt Area', phone: '139', tag: 'Major Rail Terminal' },
  { id: 'poi-vn-7', name: 'Kashi Vishwanath Corridor Electric Vehicle Charging', category: 'ev_charging', lat: 25.3120, lng: 83.0080, city: 'Varanasi', rating: 4.4, openNow: true, address: 'Godowlia Multilevel Parking', phone: '1800-180-222', tag: 'Fast EV Station' },

  // Goa POIs
  { id: 'poi-ga-1', name: 'Basilica of Bom Jesus', category: 'attraction', lat: 15.5009, lng: 73.9116, city: 'Goa', rating: 4.8, openNow: true, address: 'Old Goa', phone: '0832-2285790', tag: 'UNESCO World Heritage' },
  { id: 'poi-ga-2', name: 'Palolem Beach & Kayak Sanctuary', category: 'attraction', lat: 15.0100, lng: 74.0230, city: 'Goa', rating: 4.8, openNow: true, address: 'Canacona, South Goa', phone: '0832-2437777', tag: 'Scenic Coastline' },
  { id: 'poi-ga-3', name: 'Goa Medical College Hospital (GMC)', category: 'hospital', lat: 15.4608, lng: 73.8569, city: 'Goa', rating: 4.5, openNow: true, address: 'Bambolim, Tiswadi', phone: '0832-2458700', tag: 'Apex State Trauma' },
  { id: 'poi-ga-4', name: 'Goa Tourist Police Cell Panaji', category: 'police', lat: 15.4989, lng: 73.8278, city: 'Goa', rating: 4.7, openNow: true, address: 'Police HQ, Panaji', phone: '0832-2428970', tag: 'Tourist Security 24x7' },
  { id: 'poi-ga-5', name: 'HPCL Electric Mobility Fast Charger', category: 'ev_charging', lat: 15.4920, lng: 73.8210, city: 'Goa', rating: 4.6, openNow: true, address: 'Panaji Promenade', phone: '1800-419-8888', tag: 'Dual Gun CCS-2' },

  // Highway / Western Corridor Detour POIs (Ahmedabad -> Vadodara -> Surat -> Mumbai -> Pune)
  { id: 'poi-hwy-1', name: 'Highway Plaza Rest Area & Food Court', category: 'restaurant', lat: 22.3072, lng: 73.1812, city: 'Vadodara NH-48', rating: 4.4, openNow: true, address: 'NH-48 Golden Quadrilateral Km 112', phone: '0265-2441122', tag: 'Clean Restrooms & Dining', detourKm: 0.8 },
  { id: 'poi-hwy-2', name: 'Gujarat Highway Patrol & Emergency Trauma Post', category: 'police', lat: 21.1702, lng: 72.8311, city: 'Surat Highway NH-48', rating: 4.6, openNow: true, address: 'NH-48 Km 245 Toll Plaza', phone: '112 / 1033', tag: 'Highway Safety 24x7', detourKm: 0.4 },
  { id: 'poi-hwy-3', name: 'Tata Power Mega EV Fast Charging Hub', category: 'ev_charging', lat: 20.3893, lng: 72.9106, city: 'Vapi NH-48', rating: 4.7, openNow: true, address: 'NH-48 Gateway Complex', phone: '1800-209-5161', tag: '120kW Superfast EV Charger', detourKm: 1.2 },
  { id: 'poi-hwy-4', name: 'Indian Oil Swagat Highway Dhaba & Motel', category: 'hotel', lat: 19.8234, lng: 72.9341, city: 'Manor NH-48', rating: 4.3, openNow: true, address: 'NH-48 Mumbai Corridor Km 380', phone: '02525-244111', tag: 'Driver Rest & Rooms', detourKm: 0.5 },
  { id: 'poi-hwy-5', name: 'Expressway Trauma Centre & ICU', category: 'hospital', lat: 18.7557, lng: 73.4091, city: 'Lonavala Expressway', rating: 4.7, openNow: true, address: 'Mumbai-Pune Expressway Exit 3', phone: '02114-273333', tag: 'Emergency 24x7 Trauma', detourKm: 1.8 }
];

// --- NATIONAL EMERGENCY HELPLINES ---
const nationalHelplines = [
  { name: 'National Emergency Number', number: '112', category: 'All Emergency (Police, Fire, Medical)', icon: '🚨' },
  { name: 'Ministry of Tourism 24x7 Toll-Free', number: '1363', category: 'Tourist Helpline (12 Languages)', icon: '🇮🇳' },
  { name: 'Toll-Free Tourist Support Alternative', number: '1800-11-1363', category: 'Official Govt of India Tourist Help', icon: '📞' },
  { name: 'Women Helpline (All India)', number: '1091', category: 'Women Safety & Anti-Harassment', icon: '👩' },
  { name: 'Ambulance & EMS (National Grid)', number: '108', category: 'Medical Emergency & Paramedics', icon: '🚑' },
  { name: 'National Highways Emergency', number: '1033', category: 'Highway Accident & Breakdown', icon: '🛣️' },
  { name: 'Railway Security & Assistance', number: '139', category: 'Rail & Transit Protection', icon: '🚆' },
  { name: 'National Disaster Response (NDRF)', number: '1078', category: 'Natural Disaster & Rescue', icon: '🌊' }
];

// --- EMBASSIES AND CONSULATES FOR INTERNATIONAL TRAVELERS ---
const internationalEmbassies = [
  { country: 'United States', city: 'New Delhi', phone: '+91-11-2419-8000', emergencyPhone: '+91-11-2419-8000 (Ext 1)', address: 'Shantipath, Chanakyapuri, New Delhi' },
  { country: 'United Kingdom', city: 'New Delhi', phone: '+91-11-2419-2100', emergencyPhone: '+91-11-2419-2100', address: 'Shantipath, Chanakyapuri, New Delhi' },
  { country: 'France', city: 'New Delhi', phone: '+91-11-4319-6100', emergencyPhone: '+91-11-4319-6100', address: '2/50-E Shantipath, Chanakyapuri' },
  { country: 'Germany', city: 'New Delhi', phone: '+91-11-4419-9199', emergencyPhone: '+91-98-1000-4882', address: 'No. 6/50G Shantipath, Chanakyapuri' },
  { country: 'Japan', city: 'New Delhi', phone: '+91-11-4610-4610', emergencyPhone: '+91-11-4610-4610', address: '50-G Shantipath, Chanakyapuri' },
  { country: 'Australia', city: 'New Delhi', phone: '+91-11-4139-9900', emergencyPhone: '+61-2-6261-3305', address: '1/50G Shantipath, Chanakyapuri' },
  { country: 'Canada', city: 'New Delhi', phone: '+91-11-4178-2000', emergencyPhone: '+1-613-996-8885', address: '7/8 Shantipath, Chanakyapuri' }
];

// In-memory simulation state for SOS (Prototype / Demo Simulation)
const sosIncidents = new Map();

function json(res, status, body) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS'
  });
  res.end(JSON.stringify(body));
}

// --- LOCATION-CORRECT ITINERARY GENERATOR ---
function generateItinerary(body) {
  const destIdOrName = (body.destination || 'jaipur').toLowerCase().trim();
  const matchedDest = destinations.find(d => 
    d.id.toLowerCase() === destIdOrName || 
    d.name.toLowerCase() === destIdOrName
  ) || destinations[0];

  const days = Math.min(Math.max(Number(body.days) || 3, 1), 14);
  const budgetTier = body.budgetTier || 'comfort'; // budget, comfort, luxury
  const group = body.travelGroup || 'couple'; // solo, couple, friends, family, senior
  const requestedInterests = Array.isArray(body.interests) && body.interests.length > 0
    ? body.interests.map(i => i.toLowerCase())
    : ['heritage', 'culture', 'food'];
  const stayPref = body.stayPreference || 'hotel';
  const transportPref = body.transportPreference || 'car';
  const routePref = body.routePreference || 'scenic';
  const includeNearby = body.includeNearby !== false;
  const nearbyDistance = Number(body.nearbyDistance) || 50;

  // Rate multiplier based on tier
  const tierMultiplier = budgetTier === 'luxury' ? 2.8 : budgetTier === 'budget' ? 0.7 : 1.1;
  const stayCostPerDay = Math.round(matchedDest.price * tierMultiplier);

  // Filter valid nearby places within user distance
  const validNearby = (matchedDest.nearbyPlaces || []).filter(np => np.distanceKm <= nearbyDistance);

  // Curated activity pools per destination for 100% location correctness
  const activityCatalog = {
    jaipur: [
      { title: 'Sunrise Ascent to Amber Palace & Sheesh Mahal', time: '07:30 AM', category: 'heritage', duration: '2.5 hrs', approxCost: 500, coords: { lat: 26.9855, lng: 75.8513 } },
      { title: 'Explore Panna Meena Ka Kund Ancient Stepwell', time: '10:30 AM', category: 'heritage', duration: '1 hr', approxCost: 0, coords: { lat: 26.9870, lng: 75.8530 } },
      { title: 'Traditional Rajasthani Thali Tasting at 1135 AD or LMB', time: '01:00 PM', category: 'food', duration: '1.5 hrs', approxCost: 850, coords: { lat: 26.9200, lng: 75.8230 } },
      { title: 'Visit City Palace Royal Quarters & Jantar Mantar Observatory', time: '03:00 PM', category: 'culture', duration: '2.5 hrs', approxCost: 700, coords: { lat: 26.9258, lng: 75.8236 } },
      { title: 'Sunset Views over Pink City at Nahargarh Fort Padao', time: '06:00 PM', category: 'nature', duration: '2 hrs', approxCost: 350, coords: { lat: 26.9372, lng: 75.8156 } },
      { title: 'Heritage Night Walking Tour of Illuminated Hawa Mahal & Bazaars', time: '08:30 PM', category: 'shopping', duration: '1.5 hrs', approxCost: 200, coords: { lat: 26.9239, lng: 75.8267 } },
      { title: 'Hand Block Printing Workshop at Anokhi Museum of Printing', time: '09:30 AM', category: 'culture', duration: '2 hrs', approxCost: 600, coords: { lat: 26.9910, lng: 75.8500 } },
      { title: 'Excursion to Galtaji Monkey Temple & Sacred Natural Springs', time: '02:30 PM', category: 'spiritual', duration: '2.5 hrs', approxCost: 250, coords: { lat: 26.9150, lng: 75.8600 } },
      { title: 'Day Trip to Chand Baori Stepwell & Abhaneri Heritage Village', time: '08:00 AM', category: 'heritage', duration: '4 hrs', approxCost: 1200, coords: { lat: 27.0070, lng: 76.5980 } },
      { title: 'Jaipur Blue Pottery Artisan Masterclass in Sanganer', time: '11:00 AM', category: 'culture', duration: '2 hrs', approxCost: 800, coords: { lat: 26.8150, lng: 75.7700 } }
    ],
    varanasi: [
      { title: 'Silent Sunrise Wooden Boat Ride along the 84 Ancient Ghats', time: '05:30 AM', category: 'spiritual', duration: '2 hrs', approxCost: 400, coords: { lat: 25.3075, lng: 83.0104 } },
      { title: 'Sacred Darshan at Kashi Vishwanath Corridor & Annapurna Temple', time: '08:30 AM', category: 'spiritual', duration: '2 hrs', approxCost: 0, coords: { lat: 25.3109, lng: 83.0107 } },
      { title: 'Breakfast Walk: Hot Banarasi Kachori-Jalebi & Thandai at Ram Bhandar', time: '11:00 AM', category: 'food', duration: '1.5 hrs', approxCost: 250, coords: { lat: 25.3120, lng: 83.0080 } },
      { title: 'Excursion to Sarnath: Dhamek Stupa, Deer Park & Ashoka Lion Capital', time: '02:00 PM', category: 'heritage', duration: '3 hrs', approxCost: 450, coords: { lat: 25.3811, lng: 83.0232 } },
      { title: 'Witness Grand Evening Maha Aarti Ceremony from Boat at Dashashwamedh', time: '06:30 PM', category: 'culture', duration: '2 hrs', approxCost: 300, coords: { lat: 25.3075, lng: 83.0104 } },
      { title: 'Banarasi Silk Weaving Heritage Walk in Madanpura Weavers Colony', time: '10:00 AM', category: 'culture', duration: '2.5 hrs', approxCost: 350, coords: { lat: 25.3020, lng: 83.0010 } },
      { title: 'Boat Crossing & Tour of 18th Century Ramnagar Fort & Vintage Armory', time: '02:30 PM', category: 'heritage', duration: '2.5 hrs', approxCost: 350, coords: { lat: 25.2680, lng: 83.0260 } },
      { title: 'Morning Yoga & Meditation Session at Assi Ghat Subah-e-Banaras', time: '06:00 AM', category: 'spiritual', duration: '1.5 hrs', approxCost: 0, coords: { lat: 25.2890, lng: 83.0060 } },
      { title: 'Old City Alleyways Exploration: Blue Lassi & Historical Havelis', time: '04:00 PM', category: 'food', duration: '2 hrs', approxCost: 200, coords: { lat: 25.3115, lng: 83.0125 } }
    ],
    goa: [
      { title: 'Heritage Walk through Colorful Fontainhas Latin Quarter & Art Galleries', time: '08:30 AM', category: 'heritage', duration: '2 hrs', approxCost: 350, coords: { lat: 15.4989, lng: 73.8278 } },
      { title: 'Visit UNESCO Basilica of Bom Jesus & Se Cathedral in Old Goa', time: '11:00 AM', category: 'culture', duration: '2 hrs', approxCost: 150, coords: { lat: 15.5009, lng: 73.9116 } },
      { title: 'Authentic Goan Seafood Lunch & Feni Tasting at Panaji Waterfront', time: '01:30 PM', category: 'food', duration: '1.5 hrs', approxCost: 950, coords: { lat: 15.4940, lng: 73.8200 } },
      { title: 'Scenic Drive & Sunset Kayaking at Palolem / Agonda Beach', time: '04:30 PM', category: 'beach', duration: '3 hrs', approxCost: 600, coords: { lat: 15.0100, lng: 74.0230 } },
      { title: 'Excursion to Dudhsagar Waterfalls & 4x4 Jeep Trek in Mollem', time: '07:30 AM', category: 'adventure', duration: '5 hrs', approxCost: 1800, coords: { lat: 15.3140, lng: 74.3140 } },
      { title: 'Guided Spice Plantation Walk with Traditional Goan Buffet in Ponda', time: '11:00 AM', category: 'nature', duration: '2.5 hrs', approxCost: 750, coords: { lat: 15.3850, lng: 74.0150 } },
      { title: 'Sunset Coastal Cruise on Mandovi River with Goan Folk Dance', time: '06:00 PM', category: 'culture', duration: '1.5 hrs', approxCost: 550, coords: { lat: 15.5010, lng: 73.8320 } }
    ],
    munnar: [
      { title: 'Morning Safari in Eravikulam National Park to spot Nilgiri Tahr', time: '07:30 AM', category: 'wildlife', duration: '3 hrs', approxCost: 550, coords: { lat: 10.1500, lng: 77.0600 } },
      { title: 'Tata Tea Processing Museum Tour & Tea Tasting Session', time: '11:30 AM', category: 'culture', duration: '1.5 hrs', approxCost: 250, coords: { lat: 10.0820, lng: 77.0580 } },
      { title: 'Traditional Kerala Sadhya Lunch in Munnar Town', time: '01:00 PM', category: 'food', duration: '1 hr', approxCost: 400, coords: { lat: 10.0889, lng: 77.0595 } },
      { title: 'Speedboating & Scenic Stroll around Mattupetty Lake & Dam', time: '02:30 PM', category: 'nature', duration: '2 hrs', approxCost: 500, coords: { lat: 10.1060, lng: 77.1240 } },
      { title: 'Panoramic Sunset View from Top Station overlooking Tamil Nadu Plains', time: '05:30 PM', category: 'nature', duration: '2 hrs', approxCost: 150, coords: { lat: 10.1250, lng: 77.2450 } },
      { title: '4x4 Off-Road Sunrise Expedition to Kolukkumalai Organic Tea Estate', time: '04:30 AM', category: 'adventure', duration: '4.5 hrs', approxCost: 2200, coords: { lat: 10.1100, lng: 77.2000 } },
      { title: 'Cardamom & Pepper Spice Plantation Trail with Local Naturalist', time: '10:30 AM', category: 'nature', duration: '2 hrs', approxCost: 450, coords: { lat: 10.0500, lng: 77.0300 } }
    ],
    leh: [
      { title: 'Acclimatization Walk & Shanti Stupa Panoramic View over Leh Valley', time: '09:00 AM', category: 'nature', duration: '2 hrs', approxCost: 100, coords: { lat: 34.1670, lng: 77.5840 } },
      { title: 'Leh Palace Royal Museum & Ancient Namgyal Tsemo Gompa', time: '11:30 AM', category: 'heritage', duration: '2 hrs', approxCost: 300, coords: { lat: 34.1650, lng: 77.5870 } },
      { title: 'Thukpa, Momos & Herbal Butter Tea at Tibetan Kitchen', time: '01:30 PM', category: 'food', duration: '1 hr', approxCost: 450, coords: { lat: 34.1526, lng: 77.5771 } },
      { title: 'Excursion along Indus River to Thiksey Monastery & Hemis Museum', time: '03:00 PM', category: 'spiritual', duration: '3 hrs', approxCost: 500, coords: { lat: 34.0580, lng: 77.6670 } },
      { title: 'Cross Khardung La Pass (17,982 ft) into Majestic Nubra Valley', time: '07:00 AM', category: 'adventure', duration: '5 hrs', approxCost: 2500, coords: { lat: 34.2790, lng: 77.6050 } },
      { title: 'Bactrian Double-Humped Camel Ride on Hunder White Sand Dunes', time: '04:30 PM', category: 'adventure', duration: '2 hrs', approxCost: 600, coords: { lat: 34.5800, lng: 77.4700 } },
      { title: 'Full Day Expedition to Shimmering Pangong Tso Glacial Lake', time: '06:00 AM', category: 'nature', duration: '8 hrs', approxCost: 3200, coords: { lat: 33.7590, lng: 78.6670 } }
    ]
  };

  // Fallback generic generator for other destinations
  const defaultActivities = (matchedDest.highlights || []).map((h, idx) => ({
    title: `Discover ${h} with Local Insights`,
    time: ['08:30 AM', '11:30 AM', '02:30 PM', '05:30 PM'][idx % 4],
    category: matchedDest.category.toLowerCase(),
    duration: '2 hrs',
    approxCost: 350 + (idx * 100),
    coords: {
      lat: matchedDest.coordinates.lat + ((idx % 3 - 1) * 0.015),
      lng: matchedDest.coordinates.lng + ((idx % 2 === 0 ? 1 : -1) * 0.015)
    }
  }));

  const destinationActivities = activityCatalog[matchedDest.id] || defaultActivities;

  // Build Day by Day Plan with strict location correctness and controlled variety
  const plan = [];
  let currentActivityIndex = 0;

  for (let i = 0; i < days; i++) {
    const dayNumber = i + 1;
    const dayActivities = [];

    // Take 3 non-repeating activities for this day
    for (let k = 0; k < 3; k++) {
      const act = destinationActivities[currentActivityIndex % destinationActivities.length];
      dayActivities.push(act);
      currentActivityIndex++;
    }

    // Add valid nearby place if applicable on middle days
    let dayNearby = null;
    if (includeNearby && validNearby.length > 0) {
      dayNearby = validNearby[i % validNearby.length];
    }

    // Select matched stay suggestion
    const staySuggestion = (matchedDest.stays && matchedDest.stays.length > 0)
      ? matchedDest.stays[i % matchedDest.stays.length]
      : { name: `${matchedDest.name} Heritage Boutique Stay`, type: 'Heritage Hotel', price: stayCostPerDay, rating: 4.7 };

    const dayActivitiesCost = dayActivities.reduce((acc, a) => acc + a.approxCost, 0);
    const dayFoodCost = Math.round(stayCostPerDay * 0.35);
    const dayTransitCost = Math.round(stayCostPerDay * 0.25);
    const dayTotalCost = stayCostPerDay + dayActivitiesCost + dayFoodCost + dayTransitCost;

    plan.push({
      day: dayNumber,
      title: dayNumber === 1 
        ? `Day 1: Arrival & Heart of ${matchedDest.name}` 
        : dayNumber === days 
        ? `Day ${dayNumber}: Grand Finale & Cultural Immersion in ${matchedDest.name}`
        : `Day ${dayNumber}: Deep Dive & Scenic Exploration`,
      activities: dayActivities,
      nearbySpot: dayNearby,
      hotelSuggestion: staySuggestion,
      costEstimate: {
        stay: stayCostPerDay,
        activities: dayActivitiesCost,
        food: dayFoodCost,
        transit: dayTransitCost,
        total: dayTotalCost
      },
      travelTime: `${2 + (i % 2)} hrs local transit`,
      routePoints: dayActivities.map(a => a.coords),
      safetyNote: `Verified Tourist Desk: ${matchedDest.emergencyServices?.touristPolice || 'National 112 Active'}`
    });
  }

  const totalEstimatedCost = plan.reduce((acc, p) => acc + p.costEstimate.total, 0);

  return {
    title: `${days}-Day ${matchedDest.name} Authentic Journey`,
    destination: matchedDest,
    destinationName: matchedDest.name,
    days,
    group: group || 'Couple',
    pace: body.pace || 'Balanced',
    budgetTier,
    interests: requestedInterests,
    stayPreference: stayPref,
    transportMode: transportPref,
    estimatedTotalCost: totalEstimatedCost,
    validNearbyCount: validNearby.length,

    dailyPlan: plan.map(p => ({
      dayNumber: p.day,
      dayTitle: p.title,
      activities: p.activities.map(a => ({
        time: a.time,
        activity: a.title,
      location: `${matchedDest.name}`,
        duration: a.duration
      })),
      nearbyExcursion: p.nearbySpot ? { name: p.nearbySpot.name, distanceKm: p.nearbySpot.distanceKm, highlights: [p.nearbySpot.type, p.nearbySpot.time] } : null,
      recommendedStay: p.hotelSuggestion ? p.hotelSuggestion.name : `${matchedDest.name} Heritage Stay`,
      dayCostEstimate: p.costEstimate.total
    })),
    plan
  };
}


// --- COMPREHENSIVE INDIAN CITIES & TOWNS GEOLOCATION DICTIONARY ---
const INDIAN_CITIES_COORDS = {
  'mumbai': { lat: 19.0760, lng: 72.8777, name: 'Mumbai', state: 'Maharashtra' },
  'delhi': { lat: 28.6139, lng: 77.2090, name: 'Delhi', state: 'Delhi' },
  'newdelhi': { lat: 28.6139, lng: 77.2090, name: 'New Delhi', state: 'Delhi' },
  'bengaluru': { lat: 12.9716, lng: 77.5946, name: 'Bengaluru', state: 'Karnataka' },
  'bangalore': { lat: 12.9716, lng: 77.5946, name: 'Bengaluru', state: 'Karnataka' },
  'hyderabad': { lat: 17.3850, lng: 78.4867, name: 'Hyderabad', state: 'Telangana' },
  'ahmedabad': { lat: 23.0225, lng: 72.5714, name: 'Ahmedabad', state: 'Gujarat' },
  'chennai': { lat: 13.0827, lng: 80.2707, name: 'Chennai', state: 'Tamil Nadu' },
  'kolkata': { lat: 22.5726, lng: 88.3639, name: 'Kolkata', state: 'West Bengal' },
  'surat': { lat: 21.1702, lng: 72.8311, name: 'Surat', state: 'Gujarat' },
  'pune': { lat: 18.5204, lng: 73.8567, name: 'Pune', state: 'Maharashtra' },
  'jaipur': { lat: 26.9124, lng: 75.7873, name: 'Jaipur', state: 'Rajasthan' },
  'lucknow': { lat: 26.8467, lng: 80.9462, name: 'Lucknow', state: 'Uttar Pradesh' },
  'kanpur': { lat: 26.4499, lng: 80.3319, name: 'Kanpur', state: 'Uttar Pradesh' },
  'nagpur': { lat: 21.1458, lng: 79.0882, name: 'Nagpur', state: 'Maharashtra' },
  'indore': { lat: 22.7196, lng: 75.8577, name: 'Indore', state: 'Madhya Pradesh' },
  'thane': { lat: 19.2183, lng: 72.9781, name: 'Thane', state: 'Maharashtra' },
  'bhopal': { lat: 23.2599, lng: 77.4126, name: 'Bhopal', state: 'Madhya Pradesh' },
  'visakhapatnam': { lat: 17.6868, lng: 83.2185, name: 'Visakhapatnam', state: 'Andhra Pradesh' },
  'patna': { lat: 25.5941, lng: 85.1376, name: 'Patna', state: 'Bihar' },
  'vadodara': { lat: 22.3072, lng: 73.1812, name: 'Vadodara', state: 'Gujarat' },
  'ghaziabad': { lat: 28.6692, lng: 77.4538, name: 'Ghaziabad', state: 'Uttar Pradesh' },
  'ludhiana': { lat: 30.9010, lng: 75.8573, name: 'Ludhiana', state: 'Punjab' },
  'agra': { lat: 27.1767, lng: 78.0081, name: 'Agra', state: 'Uttar Pradesh' },
  'nashik': { lat: 19.9975, lng: 73.7898, name: 'Nashik', state: 'Maharashtra' },
  'faridabad': { lat: 28.4089, lng: 77.3178, name: 'Faridabad', state: 'Haryana' },
  'meerut': { lat: 28.9845, lng: 77.7064, name: 'Meerut', state: 'Uttar Pradesh' },
  'rajkot': { lat: 22.3039, lng: 70.8022, name: 'Rajkot', state: 'Gujarat' },
  'varanasi': { lat: 25.3176, lng: 82.9739, name: 'Varanasi', state: 'Uttar Pradesh' },
  'srinagar': { lat: 34.0837, lng: 74.7973, name: 'Srinagar', state: 'Jammu & Kashmir' },
  'aurangabad': { lat: 19.8762, lng: 75.3433, name: 'Chhatrapati Sambhaji Nagar', state: 'Maharashtra' },
  'amritsar': { lat: 31.6340, lng: 74.8723, name: 'Amritsar', state: 'Punjab' },
  'navimumbai': { lat: 19.0330, lng: 73.0297, name: 'Navi Mumbai', state: 'Maharashtra' },
  'prayagraj': { lat: 25.4358, lng: 81.8463, name: 'Prayagraj', state: 'Uttar Pradesh' },
  'allahabad': { lat: 25.4358, lng: 81.8463, name: 'Prayagraj', state: 'Uttar Pradesh' },
  'ranchi': { lat: 23.3441, lng: 85.3096, name: 'Ranchi', state: 'Jharkhand' },
  'howrah': { lat: 22.5958, lng: 88.2636, name: 'Howrah', state: 'West Bengal' },
  'coimbatore': { lat: 11.0168, lng: 76.9558, name: 'Coimbatore', state: 'Tamil Nadu' },
  'jabalpur': { lat: 23.1815, lng: 79.9864, name: 'Jabalpur', state: 'Madhya Pradesh' },
  'gwalior': { lat: 26.2183, lng: 78.1828, name: 'Gwalior', state: 'Madhya Pradesh' },
  'vijayawada': { lat: 16.5062, lng: 80.6480, name: 'Vijayawada', state: 'Andhra Pradesh' },
  'jodhpur': { lat: 26.2389, lng: 73.0243, name: 'Jodhpur', state: 'Rajasthan' },
  'madurai': { lat: 9.9252, lng: 78.1198, name: 'Madurai', state: 'Tamil Nadu' },
  'raipur': { lat: 21.2514, lng: 81.6296, name: 'Raipur', state: 'Chhattisgarh' },
  'kota': { lat: 25.2138, lng: 75.8648, name: 'Kota', state: 'Rajasthan' },
  'guwahati': { lat: 26.1445, lng: 91.7362, name: 'Guwahati', state: 'Assam' },
  'chandigarh': { lat: 30.7333, lng: 76.7794, name: 'Chandigarh', state: 'Chandigarh' },
  'mysuru': { lat: 12.2958, lng: 76.6394, name: 'Mysuru', state: 'Karnataka' },
  'mysore': { lat: 12.2958, lng: 76.6394, name: 'Mysuru', state: 'Karnataka' },
  'gurgaon': { lat: 28.4595, lng: 77.0266, name: 'Gurugram', state: 'Haryana' },
  'gurugram': { lat: 28.4595, lng: 77.0266, name: 'Gurugram', state: 'Haryana' },
  'noida': { lat: 28.5355, lng: 77.3910, name: 'Noida', state: 'Uttar Pradesh' },
  'bhubaneswar': { lat: 20.2961, lng: 85.8245, name: 'Bhubaneswar', state: 'Odisha' },
  'thiruvananthapuram': { lat: 8.5241, lng: 76.9366, name: 'Thiruvananthapuram', state: 'Kerala' },
  'trivandrum': { lat: 8.5241, lng: 76.9366, name: 'Thiruvananthapuram', state: 'Kerala' },
  'kochi': { lat: 9.9312, lng: 76.2673, name: 'Kochi', state: 'Kerala' },
  'cochin': { lat: 9.9312, lng: 76.2673, name: 'Kochi', state: 'Kerala' },
  'dehradun': { lat: 30.3165, lng: 78.0322, name: 'Dehradun', state: 'Uttarakhand' },
  'rishikesh': { lat: 30.0869, lng: 78.2676, name: 'Rishikesh', state: 'Uttarakhand' },
  'haridwar': { lat: 29.9457, lng: 78.1642, name: 'Haridwar', state: 'Uttarakhand' },
  'shimla': { lat: 31.1048, lng: 77.1734, name: 'Shimla', state: 'Himachal Pradesh' },
  'manali': { lat: 32.2432, lng: 77.1892, name: 'Manali', state: 'Himachal Pradesh' },
  'dharamshala': { lat: 32.2190, lng: 76.3234, name: 'Dharamshala', state: 'Himachal Pradesh' },
  'leh': { lat: 34.1526, lng: 77.5771, name: 'Leh', state: 'Ladakh' },
  'lonavala': { lat: 18.7557, lng: 73.4091, name: 'Lonavala', state: 'Maharashtra' },
  'khandala': { lat: 18.7610, lng: 73.3750, name: 'Khandala', state: 'Maharashtra' },
  'mahabaleshwar': { lat: 17.9307, lng: 73.6477, name: 'Mahabaleshwar', state: 'Maharashtra' },
  'shirdi': { lat: 19.7668, lng: 74.4762, name: 'Shirdi', state: 'Maharashtra' },
  'udaipur': { lat: 24.5854, lng: 73.7125, name: 'Udaipur', state: 'Rajasthan' },
  'jaisalmer': { lat: 26.9157, lng: 70.9083, name: 'Jaisalmer', state: 'Rajasthan' },
  'mountabu': { lat: 24.5926, lng: 72.7156, name: 'Mount Abu', state: 'Rajasthan' },
  'pushkar': { lat: 26.4897, lng: 74.5511, name: 'Pushkar', state: 'Rajasthan' },
  'fatehpursikri': { lat: 27.0945, lng: 77.6679, name: 'Fatehpur Sikri', state: 'Uttar Pradesh' },
  'coorg': { lat: 12.3375, lng: 75.8069, name: 'Coorg (Madikeri)', state: 'Karnataka' },
  'hampi': { lat: 15.3350, lng: 76.4600, name: 'Hampi', state: 'Karnataka' },
  'gokarna': { lat: 14.5479, lng: 74.3188, name: 'Gokarna', state: 'Karnataka' },
  'wayanad': { lat: 11.6854, lng: 76.1320, name: 'Wayanad', state: 'Kerala' },
  'munnar': { lat: 10.0889, lng: 77.0595, name: 'Munnar', state: 'Kerala' },
  'thekkady': { lat: 9.6031, lng: 77.1615, name: 'Thekkady', state: 'Kerala' },
  'alleppey': { lat: 9.4981, lng: 76.3388, name: 'Alleppey (Alappuzha)', state: 'Kerala' },
  'alappuzha': { lat: 9.4981, lng: 76.3388, name: 'Alappuzha', state: 'Kerala' },
  'varkala': { lat: 8.7379, lng: 76.7163, name: 'Varkala', state: 'Kerala' },
  'kovalam': { lat: 8.4004, lng: 76.9787, name: 'Kovalam', state: 'Kerala' },
  'goa': { lat: 15.2993, lng: 74.1240, name: 'Goa', state: 'Goa' },
  'panaji': { lat: 15.4909, lng: 73.8278, name: 'Panaji', state: 'Goa' },
  'ooty': { lat: 11.4102, lng: 76.6950, name: 'Ooty (Udhagamandalam)', state: 'Tamil Nadu' },
  'kodaikanal': { lat: 10.2381, lng: 77.4892, name: 'Kodaikanal', state: 'Tamil Nadu' },
  'rameswaram': { lat: 9.2876, lng: 79.3129, name: 'Rameswaram', state: 'Tamil Nadu' },
  'kanyakumari': { lat: 8.0883, lng: 77.5385, name: 'Kanyakumari', state: 'Tamil Nadu' },
  'pondicherry': { lat: 11.9416, lng: 79.8083, name: 'Puducherry', state: 'Puducherry' },
  'puducherry': { lat: 11.9416, lng: 79.8083, name: 'Puducherry', state: 'Puducherry' },
  'puri': { lat: 19.8135, lng: 85.8312, name: 'Puri', state: 'Odisha' },
  'konark': { lat: 19.8876, lng: 86.0945, name: 'Konark', state: 'Odisha' },
  'darjeeling': { lat: 27.0410, lng: 88.2663, name: 'Darjeeling', state: 'West Bengal' },
  'gangtok': { lat: 27.3389, lng: 88.6065, name: 'Gangtok', state: 'Sikkim' },
  'shillong': { lat: 25.5788, lng: 91.8933, name: 'Shillong', state: 'Meghalaya' },
  'khajuraho': { lat: 24.8318, lng: 79.9199, name: 'Khajuraho', state: 'Madhya Pradesh' }
};

function normalizeKey(str) {
  return (str || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

async function geocodeLocation(name) {
  if (!name) return { lat: 20.5937, lng: 78.9629, name: 'India', state: 'India' };
  const key = normalizeKey(name);
  if (INDIAN_CITIES_COORDS[key]) {
    return INDIAN_CITIES_COORDS[key];
  }

  // Partial match in dict
  for (const [k, val] of Object.entries(INDIAN_CITIES_COORDS)) {
    if (k.includes(key) || key.includes(k)) {
      return val;
    }
  }

  // Query Nominatim API with 2s timeout
  return new Promise((resolve) => {
    const timeout = setTimeout(() => {
      resolve({ lat: 20.5937, lng: 78.9629, name: name, state: 'India' });
    }, 2000);

    const qUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(name)}&countrycodes=in&format=json&limit=1`;
    https.get(qUrl, { headers: { 'User-Agent': 'BharatYatraAssistant/1.0' } }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        clearTimeout(timeout);
        try {
          const parsed = JSON.parse(data);
          if (parsed && parsed.length > 0) {
            const hit = parsed[0];
            const result = {
              lat: parseFloat(hit.lat),
              lng: parseFloat(hit.lon),
              name: hit.name || name,
              state: 'India'
            };
            INDIAN_CITIES_COORDS[key] = result;
            resolve(result);
            return;
          }
        } catch (e) {}
        resolve({ lat: 20.5937, lng: 78.9629, name: name, state: 'India' });
      });
    }).on('error', () => {
      clearTimeout(timeout);
      resolve({ lat: 20.5937, lng: 78.9629, name: name, state: 'India' });
    });
  });
}

async function fetchOsrmRoute(fromCoord, toCoord) {
  return new Promise((resolve) => {
    const timeout = setTimeout(() => {
      resolve(null);
    }, 2500);

    const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${fromCoord.lng},${fromCoord.lat};${toCoord.lng},${toCoord.lat}?overview=full&geometries=geojson`;
    https.get(osrmUrl, { headers: { 'User-Agent': 'BharatYatraAssistant/1.0' } }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        clearTimeout(timeout);
        try {
          const parsed = JSON.parse(data);
          if (parsed && parsed.routes && parsed.routes.length > 0) {
            const r = parsed.routes[0];
            resolve({
              distanceKm: Number((r.distance / 1000).toFixed(1)),
              drivingHours: Number((r.duration / 3600).toFixed(1)),
              geometry: r.geometry // GeoJSON LineString
            });
            return;
          }
        } catch (e) {}
        resolve(null);
      });
    }).on('error', () => {
      clearTimeout(timeout);
      resolve(null);
    });
  });
}

// --- MULTI-STOP ROUTE CALCULATION ENGINE ---
async function calculateMultiStopRoute(stops, options = {}) {
  if (!Array.isArray(stops) || stops.length < 2) {
    stops = ['Ahmedabad', 'Vadodara', 'Surat', 'Mumbai', 'Pune'];
  }

  // 1. Resolve real coordinates for each stop
  const resolvedStops = [];
  for (const s of stops) {
    if (typeof s === 'object' && s.lat && s.lng) {
      resolvedStops.push({
        name: s.name || 'Waypoint',
        coordinates: { lat: Number(s.lat), lng: Number(s.lng) }
      });
    } else {
      const sName = typeof s === 'string' ? s : s.name;
      const geo = await geocodeLocation(sName);
      resolvedStops.push({
        name: sName,
        coordinates: { lat: geo.lat, lng: geo.lng }
      });
    }
  }

  const segments = [];
  let totalDistanceKm = 0;
  let totalDrivingHours = 0;
  const combinedCoordinates = [];

  // 2. Compute driving routes for consecutive segments
  for (let i = 0; i < resolvedStops.length - 1; i++) {
    const fromStop = resolvedStops[i];
    const toStop = resolvedStops[i + 1];
    const fromC = fromStop.coordinates;
    const toC = toStop.coordinates;

    const fromKey = normalizeKey(fromStop.name);
    const toKey = normalizeKey(toStop.name);

    // Attempt real OSRM driving calculation
    let osrm = await fetchOsrmRoute(fromC, toC);

    let segDistanceKm = 0;
    let segDrivingHours = 0;
    let segCoords = [];

    if (osrm && osrm.distanceKm > 0) {
      segDistanceKm = osrm.distanceKm;
      segDrivingHours = osrm.drivingHours;
      if (osrm.geometry && Array.isArray(osrm.geometry.coordinates)) {
        segCoords = osrm.geometry.coordinates;
      }
    } else {
      // High-accuracy haversine with road curvature multiplier
      const dLat = (toC.lat - fromC.lat) * Math.PI / 180;
      const dLng = (toC.lng - fromC.lng) * Math.PI / 180;
      const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                Math.cos(fromC.lat * Math.PI / 180) * Math.cos(toC.lat * Math.PI / 180) *
                Math.sin(dLng/2) * Math.sin(dLng/2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
      const directKm = Math.round(6371 * c);
      segDistanceKm = Math.max(15, Math.round(directKm * 1.28));
      segDrivingHours = Number((segDistanceKm / 65).toFixed(1));
      segCoords = [[fromC.lng, fromC.lat], [toC.lng, toC.lat]];
    }

    totalDistanceKm += segDistanceKm;
    totalDrivingHours += segDrivingHours;

    if (segCoords.length > 0) {
      if (combinedCoordinates.length > 0) {
        // Append without duplicating joint vertex
        combinedCoordinates.push(...segCoords.slice(1));
      } else {
        combinedCoordinates.push(...segCoords);
      }
    }

    // Dynamic Highway Name detection
    let hwName = 'National Highway Corridor';
    if ((fromKey.includes('mumbai') && toKey.includes('pune')) || (fromKey.includes('pune') && toKey.includes('mumbai'))) {
      hwName = 'Mumbai-Pune Expressway (NE 1)';
    } else if ((fromKey.includes('delhi') && toKey.includes('agra')) || (fromKey.includes('agra') && toKey.includes('delhi'))) {
      hwName = 'Yamuna Expressway (NE 2)';
    } else if ((fromKey.includes('delhi') && toKey.includes('jaipur')) || (fromKey.includes('jaipur') && toKey.includes('delhi'))) {
      hwName = 'Delhi-Jaipur Expressway (NE 4 / NH-48)';
    } else if (fromKey.includes('ahmedabad') || toKey.includes('vadodara') || toKey.includes('surat') || toKey.includes('mumbai')) {
      hwName = 'National Highway 48 (Golden Quadrilateral)';
    } else if (fromKey.includes('bengaluru') || toKey.includes('mysuru')) {
      hwName = 'Bengaluru-Mysuru Access-Controlled Expressway (NH-275)';
    } else if (fromKey.includes('lucknow') || toKey.includes('agra')) {
      hwName = 'Agra-Lucknow Expressway (6-lane)';
    }

    segments.push({
      from: fromStop.name,
      to: toStop.name,
      fromCoords: fromC,
      toCoords: toC,
      distanceKm: Math.round(segDistanceKm),
      durationHours: Number(segDrivingHours.toFixed(1)),
      drivingTimeHours: Number(segDrivingHours.toFixed(1)),
      tollEstimate: Math.round(segDistanceKm * 1.65),
      highway: hwName,
      highwayName: hwName,
      stopoverRecommendation: `${fromStop.name} Food Plaza, Rest Oasis & Fast EV Charger`,
      safetyCheckpoints: `${fromStop.name} Highway Police Patrol & 24x7 Ambulance Bay`,
      scenicHighlights: 'Scenic Highway Corridor & Verified Waypoint Amenities'
    });
  }

  // Recommended trip days based on driving distance and stops count
  const recommendedDays = Math.max(resolvedStops.length, Math.ceil(totalDistanceKm / 220));

  // Find Detour POIs within requested radius (default 10km)
  const detourLimitKm = Number(options.detourLimit || options.maxDetourKm) || 10;
  const nearRoutePOIs = pointsOfInterest.filter(p => (p.detourKm || 2) <= detourLimitKm);

  return {
    stops: resolvedStops,
    totalStops: resolvedStops.length,
    totalDistanceKm: Math.round(totalDistanceKm),
    totalDurationHours: Number(totalDrivingHours.toFixed(1)),
    totalDrivingHours: Number(totalDrivingHours.toFixed(1)),
    estimatedTollsInr: Math.round(totalDistanceKm * 1.65),
    recommendedDays,
    detourLimitKm,
    routePreference: options.routePreference || 'scenic',
    segments,
    geometry: {
      type: 'LineString',
      coordinates: combinedCoordinates.length > 0 ? combinedCoordinates : resolvedStops.map(s => [s.coordinates.lng, s.coordinates.lat])
    },
    detourPointsOfInterest: nearRoutePOIs
  };
}




// --- SOS INCIDENT LOGGING (Clear Prototype / Demo Simulation Label) ---
function createSosIncident(data) {
  const dateStr = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 8);
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  const incidentId = `SOS-${dateStr}-${randomSuffix}`;

  const type = data.type || 'GENERAL_EMERGENCY';
  const cityName = data.city || 'Jaipur';
  const matchedDest = destinations.find(d => d.name.toLowerCase() === cityName.toLowerCase() || d.id.toLowerCase() === cityName.toLowerCase()) || destinations[0];

  const unitCode = Math.floor(10 + Math.random() * 89);
  const vehicleNo = `DL-${Math.floor(10 + Math.random() * 89)}-${Math.floor(1000 + Math.random() * 9000)}`;

  let responseUnitName = `National ERSS Unit #${unitCode} (${vehicleNo})`;
  let primaryHospital = 'Nearest District Hospital Emergency Ward';

  if (matchedDest && matchedDest.emergencyServices) {
    if (type.includes('MEDICAL') || type.includes('ACCIDENT')) {
      responseUnitName = `EMS Rapid Response Ambulance 108 - Unit #${unitCode}`;
      primaryHospital = matchedDest.emergencyServices.hospital;
    } else if (type.includes('HARASSMENT') || type.includes('WOMEN')) {
      responseUnitName = `Tourist Safety PCR & Women Patrol #${unitCode} (${matchedDest.name})`;
      primaryHospital = matchedDest.emergencyServices.hospital;
    } else {
      responseUnitName = `Tourist Police Rapid Response Unit #${unitCode} (${matchedDest.name})`;
      primaryHospital = matchedDest.emergencyServices.hospital;
    }
  }

  const etaMinutes = Math.floor(3 + Math.random() * 3);

  const incident = {
    incidentId,
    timestamp: new Date().toISOString(),
    createdAt: Date.now(),
    type,
    status: 'DISPATCHED',
    isDemoSimulation: true,
    simulationNotice: 'PROTOTYPE / DEMO SIMULATION: Real emergency SOS calls 112 and shares GPS directly with emergency ICE contacts.',
    etaMinutes,
    assignedUnit: {
      name: responseUnitName,
      etaMinutes
    },
    nearbyMedicalFacility: {
      name: primaryHospital
    },
    dispatchMessage: `112 ERSS dispatch logged. ${responseUnitName} dispatched to GPS telemetry. Designated Apex Care: ${primaryHospital}.`,
    nearestHospital: primaryHospital,
    city: matchedDest ? matchedDest.name : cityName,
    state: matchedDest ? matchedDest.state : 'India',
    location: {
      lat: Number(data.latitude || data.lat) || (matchedDest ? matchedDest.coordinates.lat : 26.9124),
      lng: Number(data.longitude || data.lng) || (matchedDest ? matchedDest.coordinates.lng : 75.7873),
      address: data.address || `${matchedDest ? matchedDest.name : 'Central District'}, ${matchedDest ? matchedDest.state : 'India'}`
    },
    traveler: {
      name: data.travelerName || data.name || 'Aarav Sharma',
      phone: (data.iceContacts && data.iceContacts[0]) || data.phone || '+91 98765 43210',
      bloodGroup: data.bloodGroup || 'O+',
      notes: data.notes || 'Emergency distress beacon broadcast via Bharat Yatra SOS'
    },
    localServices: matchedDest ? matchedDest.emergencyServices : null,
    nationalNumbers: nationalHelplines
  };

  sosIncidents.set(incidentId, incident);

  if (sosIncidents.size > 50) {
    const oldestKey = sosIncidents.keys().next().value;
    sosIncidents.delete(oldestKey);
  }

  return incident;
}

function getSosStatus(incidentId) {
  let incident = sosIncidents.get(incidentId);
  if (!incident) {
    return {
      incidentId,
      status: 'DISPATCHED',
      isDemoSimulation: true,
      etaMinutes: 4,
      assignedUnit: 'Tourist Police PCR #14',
      progressPercent: 35,
      statusMessage: 'Patrol unit is en-route to your GPS beacon coordinates.'
    };
  }

  const secondsElapsed = Math.floor((Date.now() - incident.createdAt) / 1000);
  let status = 'DISPATCHED';
  let progressPercent = 25;
  let etaMinutes = Math.max(1, incident.etaMinutes - Math.floor(secondsElapsed / 35));
  let message = 'Emergency signal logged. 112 Control Room dispatching nearest patrol vehicle.';

  if (secondsElapsed > 12 && secondsElapsed <= 45) {
    status = 'EN_ROUTE';
    progressPercent = 55;
    message = `${incident.assignedUnit} is rushing to your location with active GPS telemetry.`;
  } else if (secondsElapsed > 45 && secondsElapsed <= 120) {
    status = 'APPROACHING';
    progressPercent = 85;
    etaMinutes = 1;
    message = `${incident.assignedUnit} is within 300 meters of your beacon. Look for emergency lights.`;
  } else if (secondsElapsed > 120) {
    status = 'ON_SCENE';
    progressPercent = 100;
    etaMinutes = 0;
    message = 'First responders have arrived on scene. Confirm your identity.';
  }

  return {
    ...incident,
    status,
    progressPercent,
    etaMinutes,
    statusMessage: message,
    secondsElapsed
  };
}

// --- MIME TYPES ---
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon'
};

// --- HTTP SERVER ---
const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);


  // CORS preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization'
    });
    return res.end();
  }

  // --- API: DESTINATIONS ---
  if (url.pathname === '/api/destinations' && req.method === 'GET') {
    const category = url.searchParams.get('category');
    const month = url.searchParams.get('month'); // 1 to 12
    let list = [...destinations];

    if (category && category !== 'all') {
      list = list.filter(d => d.category.toLowerCase() === category.toLowerCase() || (d.tags && d.tags.includes(category.toLowerCase())));
    }

    if (month) {
      const m = parseInt(month, 10);
      if (!isNaN(m) && m >= 1 && m <= 12) {
        list.sort((a, b) => {
          const aIn = (a.bestMonths || []).includes(m) ? 1 : 0;
          const bIn = (b.bestMonths || []).includes(m) ? 1 : 0;
          return bIn - aIn;
        });
      }
    }

    const normalized = list.map(d => ({
      ...d,
      image: d.image || d.imageUrl,
      imageUrl: d.image || d.imageUrl,
      price: d.price || d.pricePerDay || 3500,
      pricePerDay: d.price || d.pricePerDay || 3500,
      best: d.best || d.season || 'October–March',
      season: d.best || d.season || 'October–March'
    }));

    return json(res, 200, normalized);
  }

  // --- API: SMART ITINERARY GENERATOR ---
  if (url.pathname === '/api/itinerary' && req.method === 'POST') {
    let raw = '';
    req.on('data', c => raw += c);
    req.on('end', () => {
      try {
        const body = JSON.parse(raw || '{}');
        const plan = generateItinerary(body);
        return json(res, 200, plan);
      } catch (err) {
        return json(res, 400, { error: 'Invalid itinerary request payload', details: err.message });
      }
    });
    return;
  }

  // --- API: REGENERATE SPECIFIC DAY IN ITINERARY ---
  if (url.pathname === '/api/itinerary/regenerate-day' && req.method === 'POST') {
    let raw = '';
    req.on('data', c => raw += c);
    req.on('end', () => {
      try {
        const body = JSON.parse(raw || '{}');
        const destId = (body.destinationId || body.destination || 'jaipur').toLowerCase();
        const dayNumber = Number(body.dayNumber) || 1;
        const matchedDest = destinations.find(d => d.id === destId || d.name.toLowerCase() === destId) || destinations[0];

        const nearby = (matchedDest.nearbyPlaces && matchedDest.nearbyPlaces.length > 0)
          ? matchedDest.nearbyPlaces[(dayNumber - 1) % matchedDest.nearbyPlaces.length]
          : null;

        const stay = (matchedDest.stays && matchedDest.stays.length > 0)
          ? matchedDest.stays[(dayNumber - 1) % matchedDest.stays.length].name
          : `${matchedDest.name} Heritage Stay`;

        return json(res, 200, {
          dayNumber: dayNumber,
          dayTitle: `Day ${dayNumber}: Authentic Artisan & Heritage Trail in ${matchedDest.name}`,
          activities: [
            { time: '08:30 AM', activity: `Sunrise Heritage Walk & Historic Gateways`, location: `${matchedDest.name} Heritage District`, duration: '2.5 hrs' },
            { time: '01:00 PM', activity: `Authentic Regional Lunch & Chef's Special`, location: matchedDest.foodSpecialties ? matchedDest.foodSpecialties[0] : `${matchedDest.name} Traditional Dining`, duration: '1.5 hrs' },
            { time: '04:00 PM', activity: `Artisan Workshop & Master Craft Trail`, location: `${matchedDest.name} Artisan Enclave`, duration: '2.5 hrs' },
            { time: '07:30 PM', activity: `Illuminated Evening Trail & Cultural Music`, location: matchedDest.highlights ? matchedDest.highlights[0] : matchedDest.name, duration: '2 hrs' }
          ],
          nearbyExcursion: nearby ? { name: nearby.name, distanceKm: nearby.distanceKm, highlights: [nearby.type, nearby.time] } : null,
          recommendedStay: stay,
          dayCostEstimate: Math.round((matchedDest.price || 3500) * 1.15)
        });
      } catch (err) {
        return json(res, 400, { error: 'Could not regenerate day', details: err.message });
      }

    });
    return;
  }

  // --- API: LOCAL GUIDES ---
  if (url.pathname === '/api/guides' && req.method === 'GET') {
    const city = url.searchParams.get('city');
    let list = [...guides];
    if (city && city !== 'all') {
      list = list.filter(g => g.city.toLowerCase() === city.toLowerCase() || g.state.toLowerCase() === city.toLowerCase());
    }
    const normalized = list.map(g => ({
      ...g,
      avatar: g.avatar || g.photoUrl,
      photoUrl: g.avatar || g.photoUrl
    }));
    return json(res, 200, normalized);
  }

  // --- API: POINTS OF INTEREST FOR MAP ---
  if ((url.pathname === '/api/pois' || url.pathname === '/api/poi') && req.method === 'GET') {
    const city = url.searchParams.get('city');

    const category = url.searchParams.get('category');
    let list = [...pointsOfInterest];

    if (city && city !== 'all') {
      list = list.filter(p => p.city.toLowerCase().includes(city.toLowerCase()));
    }
    if (category && category !== 'all') {
      list = list.filter(p => p.category.toLowerCase() === category.toLowerCase());
    }
    return json(res, 200, list);
  }

  // --- API: GEOCODING (Real Indian Locations) ---
  if (url.pathname === '/api/geocode' && req.method === 'GET') {
    const q = url.searchParams.get('q');
    if (!q) return json(res, 400, { error: 'Query parameter q is required' });
    geocodeLocation(q).then(loc => {
      return json(res, 200, loc);
    }).catch(err => {
      return json(res, 200, { lat: 20.5937, lng: 78.9629, name: q, state: 'India' });
    });
    return;
  }

  // --- API: MULTI-STOP ROUTE PLANNER (Real Highway Driving & OSRM) ---
  if (url.pathname === '/api/routes/plan' && req.method === 'POST') {
    let raw = '';
    req.on('data', c => raw += c);
    req.on('end', async () => {
      try {
        const body = JSON.parse(raw || '{}');
        const routeData = await calculateMultiStopRoute(body.stops, body.options || body);
        return json(res, 200, routeData);
      } catch (err) {
        return json(res, 400, { error: 'Invalid route planning payload', details: err.message });
      }
    });
    return;
  }


  // --- API: SOS SERVICES & HELPLINES DIRECTORY ---
  if (url.pathname === '/api/sos/services' && req.method === 'GET') {
    const city = url.searchParams.get('city') || 'jaipur';
    let localServices = null;
    const match = destinations.find(d => d.name.toLowerCase() === city.toLowerCase() || d.id.toLowerCase() === city.toLowerCase()) || destinations[0];
    if (match) {
      localServices = { city: match.name, state: match.state, services: match.emergencyServices };
    }

    const localDir = match && match.emergencyServices ? {
      touristPoliceStation: { name: match.emergencyServices.touristPolice, phone: '0141-2601934' },
      apexHospital: { name: match.emergencyServices.hospital, emergencyPhone: '0141-2560291' },
      ambulanceDepot: { name: `${match.name} Rapid Ambulance Unit`, phone: '108 / 102' },
      allNightPharmacy: { name: `Apollo 24x7 Chemist (${match.name})`, address: `${match.name} Central` }
    } : {
      touristPoliceStation: { name: 'Central Tourist Police Hub', phone: '112' },
      apexHospital: { name: 'District Apex Hospital & Trauma Ward', emergencyPhone: '108' },
      ambulanceDepot: { name: '24x7 Emergency Ambulance Depot', phone: '108' },
      allNightPharmacy: { name: 'City 24x7 Chemist Hub', address: 'Central Area' }
    };

    return json(res, 200, {
      nationalHelplines,
      embassies: internationalEmbassies,
      internationalEmbassies,
      localDirectory: localDir,
      destinations: destinations.map(d => ({
        id: d.id,
        name: d.name,
        state: d.state,
        emergencyServices: d.emergencyServices,
        coordinates: d.coordinates
      })),
      currentSelection: localServices
    });
  }


  // --- API: SOS TRIGGER ---
  if (url.pathname === '/api/sos/trigger' && req.method === 'POST') {
    let raw = '';
    req.on('data', c => raw += c);
    req.on('end', () => {
      try {
        const body = JSON.parse(raw || '{}');
        const incident = createSosIncident(body);
        return json(res, 201, {
          success: true,
          message: 'SOS Emergency Alert logged in demo simulator. In production, 112 and ICE contacts are alerted.',
          incident
        });
      } catch (err) {
        return json(res, 400, { error: 'Invalid SOS trigger payload', details: err.message });
      }
    });
    return;
  }

  // --- API: SOS STATUS POLLING ---
  if (url.pathname.startsWith('/api/sos/status/') && req.method === 'GET') {
    const incidentId = url.pathname.replace('/api/sos/status/', '').trim();
    return json(res, 200, getSosStatus(incidentId));
  }

  // --- STATIC FILE SERVING ---
  let file = url.pathname === '/' ? '/index.html' : decodeURIComponent(url.pathname);
  file = path.normalize(path.join(publicDir, file));
  if (!file.startsWith(publicDir)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  fs.readFile(file, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('404 Not Found');
    }
    res.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream' });
    res.end(data);
  });
});

let currentPort = PORT;
function startServer(portToTry) {
  server.listen(portToTry, () => {
    console.log(`Bharat Yatra is running at http://localhost:${portToTry}`);
  });
}

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    currentPort += 1;
    console.log(`Port ${currentPort - 1} in use, trying port ${currentPort}...`);
    startServer(currentPort);
  } else {
    console.error('Server error:', err);
  }
});

startServer(currentPort);

