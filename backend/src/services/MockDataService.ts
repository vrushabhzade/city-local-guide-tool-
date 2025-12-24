// Temporary mock data service for demonstration when MongoDB is not available
export class MockDataService {
  private static cities = [
    {
      _id: '1',
      name: 'Mumbai',
      localName: 'मुंबई',
      tier: 1,
      population: 12442373,
      area: 603.4,
      elevation: 14,
      coordinates: { lat: 19.0760, lng: 72.8777 },
      subtitle: 'The Financial Capital & Bollywood Hub',
      climate: {
        seasons: [
          {
            name: 'Winter',
            months: ['October', 'November', 'December', 'January', 'February'],
            temperature: { min: 15, max: 30, unit: 'celsius' },
            rainfall: 10,
            description: 'Cool, dry, pleasant, excellent visibility - ideal for sightseeing'
          },
          {
            name: 'Summer',
            months: ['March', 'April', 'May'],
            temperature: { min: 25, max: 40, unit: 'celsius' },
            rainfall: 20,
            description: 'Hot & humid, occasional heat waves, water shortage'
          },
          {
            name: 'Monsoon',
            months: ['June', 'July', 'August', 'September'],
            temperature: { min: 24, max: 32, unit: 'celsius' },
            rainfall: 3000,
            description: 'Heavy rains, waterlogging, landslide risks in coastal areas'
          }
        ],
        bestVisitTime: 'October-February (Winter): 15-30°C, clear skies',
        avoid: 'June-September (Monsoon - 80% humidity, 3000mm rainfall), March-May (Heat 35-40°C)',
        peakSeason: 'December-January (crowds, higher prices)',
        sweetSpot: 'October-November, February (weather + fewer crowds)'
      },
      attractions: [
        'Gateway of India - Iconic 26m arch, built 1911, sunset views, boat rides to Elephanta Caves',
        'Taj Mahal Palace Hotel - Historic luxury hotel (1903), architecture marvel, photo spot',
        'Marine Drive - 3.5km curved boulevard, "Queen\'s Necklace" night view, jogging/walking',
        'Elephanta Caves - UNESCO site, 5th-century rock-cut temples, 60-minute ferry from Gateway',
        'Colaba Causeway - Shopping, street food, hippie culture, colonial buildings, sunset point',
        'Haji Ali Dargah - Mosque on tiny island, accessible during low tide, religious significance',
        'Chhatrapati Shivaji Terminus (CST) - Gothic-Victorian architecture, UNESCO heritage, working station',
        'Mani Bhavan - Gandhi\'s residence, museum, historical significance',
        'Siddhivinayak Temple - Ganesh temple, spiritual importance, early morning visits recommended',
        'Juhu Beach - People\'s beach, street food paradise, sunset watching, casual vibe',
        'Bandra-Worli Sea Link - Engineering marvel, 5.6km bridge, night photography',
        'Film City, Goregaon - Bollywood studios, guided tours available, movie sets',
        'Kala Ghoda - Art district, galleries, museums, cafes, street art, creative hub',
        'Hanging Gardens - Banyan trees, sunset views, cool retreat',
        'Dharavi Slum Tour - Social tourism, pottery, textile workshops, authentic local life'
      ],
      transport: {
        flights: 'Indira Gandhi Int\'l (Delhi) - 2 hours, Cost: ₹3,000-8,000',
        trains: 'Central Railway: Delhi (16 hrs), Pune (3 hrs), Nagpur (18 hrs), Cost: ₹500-3,000',
        buses: 'Pune (3 hrs, ₹200-400), Nashik (6 hrs, ₹300-500)',
        local: 'Metro: ₹10-40, Local Trains: ₹5-40, Buses: ₹5-25, Auto: ₹25-100, Taxis: ₹50-300'
      },
      accommodation: {
        budget: 'Colaba Guesthouses, Backpackers hostels: ₹500-1,500/night',
        midRange: '3-star hotels: ₹2,000-6,000/night in Bandra, Andheri, Dadar',
        luxury: '5-star hotels: ₹8,000-15,000+/night - Taj Mahal Palace, ITC Grand Central'
      },
      safety: {
        safeAreas: 'Fort, Colaba, Bandra, Marine Drive, Worli (daytime)',
        avoid: 'Dharavi after dark, deserted lanes after 9 PM',
        womenTravelers: 'Use registered taxis/Uber, avoid late night travel alone',
        emergency: 'Police 100, Ambulance 102, Tourist Police 022-2207 8333'
      },
      hiddenGems: [
        'Versova Beach - Local hangout, less touristy, sunset, street food',
        'Banganga Tank, Malabar Hill - Ancient water tank, heritage site, peaceful',
        'Promenade at Bandra - Coastal walk, local food stalls, sunset',
        'Mount Mary Church, Bandra - Religious site, architectural beauty, peaceful'
      ],
      localFood: [
        'Vada Pav - ₹15-30, best at vendor stalls, breakfast/evening',
        'Pav Bhaji - ₹30-50, street vendors, butter-rich spicy potato',
        'Misal Pav - ₹40-80, Pune style available in Mumbai, spicy bean curry',
        'Bhel Puri - ₹20-40, Juhu Beach vendors, puffed rice snack',
        'Biryani - ₹150-300, Muslim-dominated areas (Kala Ghoda, Mohammed Ali Road)',
        'Seafood - ₹200-500, coastal areas (Mahim, Bandra, Colaba)'
      ],
      stayDuration: {
        quick: '1-2 days: Gateway, Marine Drive, Colaba, local food',
        moderate: '3-4 days: Add Elephanta, Film City, museums, Bollywood sightseeing',
        extended: '5-7 days: All attractions + day trips to Khandala/Lonavala, Alibaug'
      },
      festivals: [
        'Ganesh Chaturthi (Aug-Sept): 10-day celebration, street processions, immersion',
        'Diwali (Oct-Nov): Lights, firecrackers, family gatherings, market shopping',
        'Holi (March): Color festival, street water fights, community gathering'
      ],
      accessibility: 'Metro has lifts, accessible taxis available, major hotels have facilities',
      economicProfile: ['Financial Capital', 'Entertainment Industry', 'Textiles', 'Chemicals']
    },
    {
      _id: '2',
      name: 'Pune',
      localName: 'पुणे',
      tier: 1,
      population: 3124458,
      area: 331.26,
      elevation: 560,
      coordinates: { lat: 18.5204, lng: 73.8567 },
      subtitle: 'The Cultural Capital & IT Hub',
      climate: {
        seasons: [
          {
            name: 'Winter',
            months: ['October', 'November', 'December', 'January', 'February'],
            temperature: { min: 12, max: 28, unit: 'celsius' },
            rainfall: 10,
            description: 'Cool, dry, pleasant, ideal for outdoor activities'
          },
          {
            name: 'Summer',
            months: ['March', 'April', 'May'],
            temperature: { min: 22, max: 38, unit: 'celsius' },
            rainfall: 15,
            description: 'Hot, occasional dust storms, water scarcity'
          },
          {
            name: 'Monsoon',
            months: ['June', 'July', 'August', 'September'],
            temperature: { min: 22, max: 30, unit: 'celsius' },
            rainfall: 2500,
            description: 'Heavy rains, green landscape, landslide risks on highways'
          }
        ],
        bestVisitTime: 'October-February (Winter): 12-28°C, crisp mornings, clear visibility',
        avoid: 'March-May (Heat 35-38°C), June-September (Monsoon 90% humidity)',
        peakSeason: 'December-January',
        sweetSpot: 'October-November, February'
      },
      attractions: [
        'Aga Khan Palace - Heritage site where Gandhi was imprisoned, museum, beautiful architecture',
        'Shaniwar Wada - 18th-century fortified palace, historical significance, evening light show',
        'Osho Ashram - Spiritual center, meditation, international crowd',
        'Pataleshwar Cave Temple - 8th-century rock-cut temple, serene atmosphere, free entry',
        'Sinhagad Fort - Hilltop fort, 2km trek, panoramic views, historical importance',
        'Bund Garden - Riverside park, walking trail, sunset spot, picnic friendly',
        'Dagoba Hill - Buddhist site, panoramic city views, peaceful, trekking available',
        'Rajiv Gandhi Zoological Park - 52-hectare zoo, animals, family-friendly',
        'Kelkar Museum - Historical artifacts collection, unique manuscripts, lesser-known gem',
        'Chaturshringi Temple - Hilltop temple, panoramic views, pilgrimage site'
      ],
      transport: {
        flights: 'Pune Airport: Delhi (2 hrs), Mumbai (1 hr), Bangalore (1.5 hrs), Cost: ₹2,000-7,000',
        trains: 'Pune Junction: Mumbai (3 hrs), Aurangabad (7 hrs), Cost: ₹500-2,000',
        buses: 'Mumbai (3 hrs, ₹150-300), Nashik (4 hrs, ₹200-350)',
        local: 'PMPML Buses: ₹5-20, Auto-rickshaws: ₹25-80, Taxis: ₹40-200'
      },
      accommodation: {
        budget: 'Hostels: ₹500-800/night (dorms), Budget hotels: ₹1,000-1,500/night',
        midRange: '3-star hotels: ₹2,000-5,000/night in Koregaon Park, Kalyani Nagar',
        luxury: '5-star properties: ₹8,000+/night - Hyatt Regency, JW Marriott, Radisson Blu'
      },
      safety: {
        safeAreas: 'Koregaon Park, Kalyani Nagar, Camp, Katraj (daytime)',
        womenTravelers: 'Generally safer than Mumbai, use registered taxis',
        emergency: 'Police 100, Women\'s Helpline 1091'
      },
      hiddenGems: [
        'Raja Bahadur Building - Colonial architecture, photo spot',
        'Birdwatching at Pashan Lake - Early morning activity, peaceful',
        'Café hopping: Blue Tokai, Shire Cafe, Moksh',
        'Street food lanes: Turf Club Road (Misal Pav capital)'
      ],
      localFood: [
        'Misal Pav - ₹40-80, Pune\'s signature breakfast (famous vendors: Bedekar, Anurag)',
        'Vada Pav - ₹15-30, working-class breakfast',
        'Puran Poli - ₹40-80, sweet bread, festival special',
        'Sukka Mutton - ₹250-350, spiced meat curry'
      ],
      stayDuration: {
        quick: '2 days: Aga Khan Palace, Shaniwar Wada, local food',
        moderate: '3-4 days: Add Osho, Sinhagad Fort, museums',
        extended: '5-7 days: All attractions + day trips to Lonavala/Khandala'
      },
      festivals: [
        'Ganesh Chaturthi (Aug-Sept): Grand celebration, processions, street events',
        'Gudi Padwa (March-April): Marathi New Year, sweet celebrations',
        'Makar Sankranti (January): Kite flying, harvesting celebration'
      ],
      accessibility: 'Auto-rickshaws accessible, some taxis have wheelchair lifts',
      economicProfile: ['IT Hub', 'Automotive', 'Education', 'Manufacturing']
    },
    {
      _id: '3',
      name: 'Nashik',
      localName: 'नाशिक',
      tier: 2,
      population: 1486973,
      area: 264.55,
      elevation: 565,
      coordinates: { lat: 19.9975, lng: 73.7898 },
      subtitle: 'The Wine Capital & Pilgrimage Hub',
      climate: {
        seasons: [
          {
            name: 'Winter',
            months: ['October', 'November', 'December', 'January', 'February'],
            temperature: { min: 12, max: 28, unit: 'celsius' },
            rainfall: 5,
            description: 'Cool, dry, perfect for vineyard visits, grape harvest season'
          },
          {
            name: 'Summer',
            months: ['March', 'April', 'May'],
            temperature: { min: 25, max: 42, unit: 'celsius' },
            rainfall: 10,
            description: 'Extremely hot, water scarcity, low tourism'
          },
          {
            name: 'Monsoon',
            months: ['June', 'July', 'August', 'September'],
            temperature: { min: 22, max: 32, unit: 'celsius' },
            rainfall: 1200,
            description: 'Heavy rains, humid, some vineyard areas flooded'
          }
        ],
        bestVisitTime: 'October-February: 12-28°C, clear skies, grape harvest season',
        avoid: 'March-May (Heat 38-42°C, dusty), June-September (Monsoon 70-90%)',
        peakSeason: 'October-November (grape season, wine festivals)',
        sweetSpot: 'October-December'
      },
      attractions: [
        'Sula Wines - Premium vineyard, wine tours, tasting rooms, restaurant with views',
        'York Winery - Old family winery, heritage experience, wine production tours',
        'Godavari River - Sacred river, boat rides, spiritual significance, riverside walks',
        'Trimbakeshwar Temple - Ancient Shiva temple, pilgrimage destination, 28km from city',
        'Margo Wines - Another major winery, wine education, tasting sessions',
        'Nashik Wine Festival - Annual event (March), wine tasting, cultural programs',
        'Ramkund - Sacred bathing ghat, pilgrimage site, riverside beauty',
        'Kalaram Temple - Hindu temple, religious importance, architecture',
        'Anjaneri Fort - Hilltop fort, Hanuman birthplace (religious belief), 28km trek',
        'Panchavati - Historical area, ancient temples, mythological significance'
      ],
      transport: {
        flights: 'Limited direct flights; via Mumbai or Pune (3-4 hrs total), Cost: ₹3,000-6,000',
        trains: 'Nashik Junction: Mumbai (6 hrs), Pune (4 hrs), Delhi (18 hrs), Cost: ₹500-2,000',
        buses: 'Mumbai (6 hrs, ₹300-500), Pune (4 hrs, ₹200-350)',
        local: 'Auto-rickshaws: ₹20-60, Taxis: ₹50-150, Bike rental: ₹400-600/day'
      },
      accommodation: {
        budget: 'Budget hotels: ₹700-1,200/night in city center, Nashik Road',
        midRange: '3-star hotels: ₹2,000-4,000/night near vineyards',
        luxury: 'Resort-style properties: ₹8,000-15,000/night - Sula Wines Resort'
      },
      safety: {
        safeAreas: 'Nashik Road, city center (generally very safe)',
        womenTravelers: 'Safer than big cities, use registered taxis',
        emergency: 'Police 100, Nashik Hospital'
      },
      hiddenGems: [
        'Sunrise at Trimbakeshwar: 28km drive, spiritual experience',
        'Wine and dine: Restaurant at Sula Wines, sunset views',
        'Godavari Riverside: Peaceful walks, morning meditation spots'
      ],
      localFood: [
        'Misal Pav - ₹40-80, breakfast staple',
        'Jaggery-based sweets - ₹50-150, Nashik specialty',
        'Wine pairings - ₹500-2,000, vineyard restaurants',
        'Grapes & fresh fruit: ₹30-100/kg, seasonal, direct from farms'
      ],
      stayDuration: {
        wine: '2-3 days: Vineyard visits, wine tasting, Godavari',
        pilgrimage: '2 days: Trimbakeshwar, temples, spiritual sites',
        extended: '4-5 days: All wineries, Anjaneri Fort trek, river activities'
      },
      festivals: [
        'Nashik Wine Festival (March): Celebrations, wine tasting, cultural events',
        'Maha Shivaratri (Feb-March): Massive pilgrimage to Trimbakeshwar'
      ],
      accessibility: 'Vineyards vary in accessibility; some have ramps, others require walking',
      economicProfile: ['Wine Production', 'Agriculture', 'Pilgrimage Tourism', 'Manufacturing']
    },
    {
      _id: '4',
      name: 'Aurangabad',
      localName: 'औरंगाबाद',
      tier: 2,
      population: 1175116,
      area: 138.5,
      elevation: 568,
      coordinates: { lat: 19.8762, lng: 75.3433 },
      subtitle: 'The Historical & Cave Capital',
      climate: {
        seasons: [
          {
            name: 'Winter',
            months: ['October', 'November', 'December', 'January', 'February'],
            temperature: { min: 10, max: 28, unit: 'celsius' },
            rainfall: 5,
            description: 'Cool, dry, excellent for cave exploration and sightseeing'
          },
          {
            name: 'Summer',
            months: ['March', 'April', 'May'],
            temperature: { min: 25, max: 40, unit: 'celsius' },
            rainfall: 10,
            description: 'Hot & dusty, extreme heat, water shortage'
          },
          {
            name: 'Monsoon',
            months: ['June', 'July', 'August', 'September'],
            temperature: { min: 22, max: 32, unit: 'celsius' },
            rainfall: 800,
            description: 'Heavy rains, humid, some caves temporarily closed'
          }
        ],
        bestVisitTime: 'October-February: 10-28°C, clear skies, ideal for cave exploration',
        avoid: 'March-May (Heat 35-40°C), June-September (Monsoon 70%)',
        peakSeason: 'October-December',
        sweetSpot: 'October-November, January-February'
      },
      attractions: [
        'Ajanta Caves - UNESCO heritage, 30 Buddhist caves, 2nd century, incredible frescoes',
        'Ellora Caves - 34 rock-cut caves (Buddhist, Hindu, Jain), 5th-13th century, Kailasa Temple',
        'Kailasa Temple - Largest single rock-cut temple, monolithic marvel, Ellora',
        'Bibi Ka Maqbara - Mughal monument, similar to Taj Mahal, beautiful gardens',
        'Daulatabad Fort - 13th-century fort, 2km from city, panoramic views',
        'Himroo Fabric Weaving - Traditional textile craft, weaving demonstration',
        'Panchakki (Water Mill) - Historic grain mill, architectural beauty, Sufi shrine',
        'Aurangabad Caves - 10 Buddhist caves, older than Ajanta, lesser-known gem',
        'Lonar Lake - Crater lake, 50km away, geological wonder, flamingo spotting',
        'Grishneshwar Temple - Jyotirlinga temple, religious significance, 30km away'
      ],
      transport: {
        flights: 'Aurangabad Airport: Mumbai (1.5 hrs), Delhi (2 hrs), Cost: ₹3,000-7,000',
        trains: 'Aurangabad Junction: Mumbai (7 hrs), Pune (8 hrs), Cost: ₹600-2,000',
        buses: 'Mumbai (8 hrs, ₹400-600), Pune (8 hrs, ₹350-500)',
        local: 'Auto-rickshaws: ₹25-70, Taxis: ₹60-150, Cave tours: ₹800-1,500/day'
      },
      accommodation: {
        budget: 'Budget hotels: ₹800-1,500/night near railway station',
        midRange: '3-star hotels: ₹2,000-4,000/night in city center',
        luxury: 'Heritage properties: ₹8,000-15,000/night - Aurangabad Taj'
      },
      safety: {
        safeAreas: 'City center, Station Road, hotel areas (generally safe)',
        womenTravelers: 'Relatively safe; use registered taxis',
        emergency: 'Police 100, Government Hospital nearby'
      },
      hiddenGems: [
        'Sunrise at Ellora Caves: Early morning visit (6-7 AM), fewer crowds',
        'Craft workshops: Himroo weavers, artisan demonstrations',
        'Sunset at Daulatabad Fort: Panoramic city views'
      ],
      localFood: [
        'Biryani - ₹150-300, Mughlai influence, famous preparation',
        'Kebab - ₹100-200, meat specialty, Mughal cuisine',
        'Nihari - ₹150-250, slow-cooked meat curry, breakfast special',
        'Haleem - ₹150-200, Ramzan specialty, meat & lentil curry'
      ],
      stayDuration: {
        caves: '2-3 days: Ajanta, Ellora, Kailasa Temple',
        historical: '3 days: Add Bibi Ka Maqbara, Daulatabad, local sites',
        extended: '4-5 days: All attractions + Lonar Lake, craft workshops'
      },
      festivals: [
        'Ganesh Chaturthi (Aug-Sept): Temple celebrations, processions',
        'Eid (Islamic calendar): Special prayers at mosques, festive atmosphere',
        'Grishneshwar Jyotirlinga Fair (Feb): Pilgrimage event, religious gathering'
      ],
      accessibility: 'Caves have steep steps; wheelchair accessibility limited',
      economicProfile: ['Tourism', 'Pharmaceuticals', 'Automobile', 'Textiles']
    },
    {
      _id: '5',
      name: 'Nagpur',
      localName: 'नागपुर',
      tier: 2,
      population: 2405421,
      area: 227.35,
      elevation: 310,
      coordinates: { lat: 21.1458, lng: 79.0882 },
      subtitle: 'The Orange Capital & Geographic Center',
      climate: {
        seasons: [
          {
            name: 'Winter',
            months: ['October', 'November', 'December', 'January', 'February'],
            temperature: { min: 10, max: 28, unit: 'celsius' },
            rainfall: 5,
            description: 'Cool, dry, pleasant, excellent weather'
          },
          {
            name: 'Summer',
            months: ['March', 'April', 'May'],
            temperature: { min: 28, max: 42, unit: 'celsius' },
            rainfall: 10,
            description: 'Extremely hot, water scarcity, dusty'
          },
          {
            name: 'Monsoon',
            months: ['June', 'July', 'August', 'September'],
            temperature: { min: 24, max: 32, unit: 'celsius' },
            rainfall: 1200,
            description: 'Heavy rains, humid, flooding in low areas'
          }
        ],
        bestVisitTime: 'October-February: 10-28°C, crisp mornings, clear skies',
        avoid: 'March-May (Heat 38-42°C, extreme), June-September (Monsoon 80%)',
        peakSeason: 'November-January',
        sweetSpot: 'October-December'
      },
      attractions: [
        'Ambazari Lake - Scenic lake, walking trails, bird watching, boating options',
        'Deekshabhoomi - Buddhist monument, Ambedkar\'s conversion site, spiritual significance',
        'Futala Lake - Man-made lake, boating, scenic beauty, picnic spot',
        'Raman Science Centre - Interactive science museum, planetarium, educational',
        'Nagzira Wildlife Sanctuary - 154 sq km sanctuary, tiger reserve, wildlife safari',
        'Sevagram Ashram - Gandhi\'s ashram, 50km away, spiritual site, museum',
        'Orange Park - Fruit gardens, orange orchards, agritourism experience',
        'Khindsi Lake - Nature spot, bird sanctuary, peace & tranquility',
        'Ramtek Temple - Ancient temple complex, 40km from city, hilltop location',
        'Seminary Hill - Sunset point, panoramic city views, peaceful retreat'
      ],
      transport: {
        flights: 'Nagpur Airport: Mumbai (1.5 hrs), Delhi (2.5 hrs), Cost: ₹2,500-6,500',
        trains: 'Nagpur Junction: Mumbai (15 hrs), Delhi (20 hrs), Cost: ₹600-2,500',
        buses: 'Mumbai (18 hrs, ₹500-800), Pune (15 hrs, ₹500-700)',
        local: 'MSRTC Buses: ₹5-20, Auto-rickshaws: ₹25-60, Taxis: ₹50-150'
      },
      accommodation: {
        budget: 'Budget hotels: ₹800-1,500/night in Sitabuldi, Central area',
        midRange: '3-star hotels: ₹2,000-4,000/night in Sitabuldi, Ajni',
        luxury: '5-star properties: ₹8,000-15,000/night - Renaissance Nagpur'
      },
      safety: {
        safeAreas: 'Sitabuldi, Central area, Lake zones (generally safe)',
        womenTravelers: 'Relatively safe; use registered taxis',
        emergency: 'Police 100, Government Medical College Hospital'
      },
      hiddenGems: [
        'Sunset at Ambazari Lake: Peaceful, scenic views',
        'Orange orchards tour: Seasonal (Sept-Feb), agritourism experience',
        'Local café culture: Chai at street vendors, authentic atmosphere'
      ],
      localFood: [
        'Saoji Cuisine - ₹150-300, Nagpur signature, spicy meat curry',
        'Oranges & Orange juice - ₹30-80/kg, famous local produce',
        'Tarri Poha - ₹30-50, spicy flattened rice, breakfast special',
        'Bhel Puri - ₹20-40, evening snack'
      ],
      stayDuration: {
        quick: '2 days: Lakes, Deekshabhoomi, local food',
        moderate: '3-4 days: Add wildlife sanctuary, Sevagram Ashram',
        extended: '5-6 days: All attractions + orange orchards, detailed exploration'
      },
      festivals: [
        'Diwali (Oct-Nov): Grand celebration, lights, family gatherings',
        'Vijayadashami (Sept-Oct): Durga Puja celebrations, cultural programs',
        'Orange Festival (Dec-Jan): Celebration of citrus harvest'
      ],
      accessibility: 'Most attractions accessible, some lakes have walking paths',
      economicProfile: ['Oranges & Agriculture', 'Coal Mining', 'Government Offices', 'Transportation Hub']
    },
    {
      _id: '6',
      name: 'Kolhapur',
      localName: 'कोल्हापूर',
      tier: 2,
      population: 549236,
      area: 65.42,
      elevation: 569,
      coordinates: { lat: 16.7050, lng: 74.2433 },
      subtitle: 'The Cultural Heritage & Spice Capital',
      climate: {
        bestVisitTime: 'October-March: 15-30°C, pleasant weather',
        avoid: 'April-June (Heat 35-40°C), July-September (Heavy monsoon)'
      },
      attractions: [
        'Mahalaxmi Temple - Ancient goddess temple, architectural marvel',
        'Panhala Fort - Hill fort, historical significance, panoramic views',
        'Rankala Lake - Scenic lake, evening walks, boating',
        'New Palace Museum - Royal artifacts, historical exhibits',
        'Bhavani Mandap - Historical building, cultural significance'
      ],
      localFood: [
        'Kolhapuri Mutton - ₹200-350, famous spicy curry',
        'Tambda Rassa - ₹150-250, red spicy curry',
        'Pandhra Rassa - ₹150-250, white curry variant',
        'Kolhapuri Chappal - Traditional footwear (not food but famous)'
      ],
      economicProfile: ['Spices', 'Sugar', 'Textiles', 'Tourism']
    },
    {
      _id: '7',
      name: 'Alibaug',
      localName: 'अलिबाग',
      tier: 3,
      population: 20000,
      area: 8.5,
      elevation: 5,
      coordinates: { lat: 18.6414, lng: 72.8722 },
      subtitle: 'The Coastal Paradise & Weekend Getaway',
      climate: {
        bestVisitTime: 'October-March: 20-30°C, pleasant coastal weather',
        avoid: 'June-September (Monsoon, rough seas)'
      },
      attractions: [
        'Alibaug Beach - Clean sandy beach, water sports, sunset views',
        'Kolaba Fort - Sea fort, accessible during low tide',
        'Kashid Beach - White sand beach, crystal clear water',
        'Murud-Janjira Fort - Island fort, boat ride required',
        'Kihim Beach - Secluded beach, bird watching'
      ],
      localFood: [
        'Fresh Seafood - ₹200-500, catch of the day',
        'Solkadhi - ₹30-50, coconut-kokum drink',
        'Koliwada Fish Fry - ₹150-300, coastal specialty',
        'Coconut Water - ₹30-50, fresh from trees'
      ],
      economicProfile: ['Tourism', 'Fishing', 'Agriculture', 'Beach Resorts']
    },
    {
      _id: '8',
      name: 'Satara',
      localName: 'सातारा',
      tier: 2,
      population: 120000,
      area: 17.5,
      elevation: 760,
      coordinates: { lat: 17.6805, lng: 74.0183 },
      subtitle: 'The Valley of Forts & Strawberries',
      climate: {
        bestVisitTime: 'October-March: 12-28°C, cool hill station weather',
        avoid: 'June-September (Heavy monsoon, landslides)'
      },
      attractions: [
        'Kaas Plateau - UNESCO site, valley of flowers (Aug-Oct)',
        'Sajjangad Fort - Spiritual significance, Samarth Ramdas samadhi',
        'Thoseghar Waterfalls - Spectacular falls, monsoon season',
        'Koyna Dam - Engineering marvel, scenic beauty',
        'Strawberry Farms - Seasonal (Dec-May), agritourism'
      ],
      localFood: [
        'Fresh Strawberries - ₹100-200/kg, seasonal specialty',
        'Strawberry Cream - ₹50-100, local dessert',
        'Misal Pav - ₹40-80, regional variant',
        'Bhel Puri - ₹20-40, evening snack'
      ],
      economicProfile: ['Agriculture', 'Strawberry Farming', 'Tourism', 'Hydroelectric Power']
    },
    {
      _id: '9',
      name: 'Lonavala',
      localName: 'लोणावळा',
      tier: 3,
      population: 57698,
      area: 38.4,
      elevation: 622,
      coordinates: { lat: 18.7537, lng: 73.4068 },
      subtitle: 'The Hill Station & Monsoon Paradise',
      climate: {
        bestVisitTime: 'October-May: 15-30°C, pleasant hill weather',
        monsoonSpecial: 'June-September: Waterfalls, green landscapes'
      },
      attractions: [
        'Tiger Point - Scenic viewpoint, valley views',
        'Bhushi Dam - Popular picnic spot, water activities',
        'Karla Caves - Ancient Buddhist caves, rock-cut architecture',
        'Lion Point - Sunset views, photography spot',
        'Rajmachi Fort - Trekking destination, historical fort'
      ],
      localFood: [
        'Chikki - ₹50-150, famous sweet, various flavors',
        'Vada Pav - ₹15-30, hill station variant',
        'Corn on Cob - ₹30-50, monsoon special',
        'Hot Tea - ₹20-40, perfect for cool weather'
      ],
      economicProfile: ['Tourism', 'Food Processing', 'Chikki Manufacturing', 'Hill Resort']
    },
    {
      _id: '10',
      name: 'Matheran',
      localName: 'माथेरान',
      tier: 3,
      population: 5139,
      area: 8.5,
      elevation: 800,
      coordinates: { lat: 18.9847, lng: 73.2673 },
      subtitle: 'The Eco-Sensitive Hill Station',
      climate: {
        bestVisitTime: 'October-June: 15-30°C, cool mountain air',
        avoid: 'July-September (Monsoon, toy train suspended)'
      },
      attractions: [
        'Panorama Point - Sunrise/sunset views, valley panorama',
        'Charlotte Lake - Scenic lake, peaceful walks',
        'One Tree Hill Point - Highest point, 360-degree views',
        'Toy Train - Heritage railway, scenic journey',
        'Louisa Point - Valley views, echo point'
      ],
      localFood: [
        'Chikki - ₹50-150, local specialty',
        'Fresh Honey - ₹200-400, mountain honey',
        'Strawberries - ₹100-200/kg, seasonal',
        'Hot Vada Pav - ₹20-40, mountain variant'
      ],
      economicProfile: ['Eco-Tourism', 'Heritage Railway', 'Honey Production', 'Hill Resort']
    },
    {
      _id: '11',
      name: 'Ratnagiri',
      localName: 'रत्नागिरी',
      tier: 2,
      population: 76062,
      area: 32.5,
      elevation: 0,
      coordinates: { lat: 16.9944, lng: 73.3000 },
      subtitle: 'The Mango Capital & Coastal Heritage',
      climate: {
        bestVisitTime: 'October-March: 20-32°C, pleasant coastal weather',
        mangoSeason: 'March-June: Famous Alphonso mangoes'
      },
      attractions: [
        'Ratnadurg Fort - Coastal fort, Arabian Sea views',
        'Ganpatipule Beach - Clean beach, Ganesh temple',
        'Thibaw Palace - Burmese king\'s residence, historical',
        'Jaigad Fort - Lighthouse, coastal views',
        'Alphonso Mango Orchards - Seasonal tours (Mar-Jun)'
      ],
      localFood: [
        'Alphonso Mangoes - ₹500-1000/dozen, world famous',
        'Kokum Sharbat - ₹30-50, cooling drink',
        'Fish Curry Rice - ₹100-200, coastal staple',
        'Solkadhi - ₹30-50, coconut-kokum drink'
      ],
      economicProfile: ['Mango Cultivation', 'Fishing', 'Tourism', 'Port Activities']
    },
    {
      _id: '12',
      name: 'Wardha',
      localName: 'वर्धा',
      tier: 3,
      population: 129064,
      area: 17.5,
      elevation: 244,
      coordinates: { lat: 20.7453, lng: 78.6022 },
      subtitle: 'The Gandhi Heritage Town',
      climate: {
        bestVisitTime: 'October-March: 12-30°C, pleasant weather',
        avoid: 'April-June (Heat 35-42°C)'
      },
      attractions: [
        'Sevagram Ashram - Gandhi\'s residence, museum, spiritual center',
        'Paramdham Ashram - Vinoba Bhave\'s ashram, peaceful',
        'Wardha River - Scenic river, peaceful walks',
        'Gandhi Museum - Historical artifacts, photo gallery',
        'Khadi Gramodyog - Traditional crafts, handloom'
      ],
      localFood: [
        'Simple Vegetarian Thali - ₹80-150, Gandhian philosophy',
        'Kheer - ₹40-80, traditional sweet',
        'Dal-Chawal - ₹60-120, simple meal',
        'Seasonal Vegetables - ₹50-100, organic farming'
      ],
      economicProfile: ['Agriculture', 'Khadi & Village Industries', 'Education', 'Spiritual Tourism']
    },
    {
      _id: '13',
      name: 'Baramati',
      localName: 'बारामती',
      tier: 3,
      population: 102671,
      area: 16.8,
      elevation: 537,
      coordinates: { lat: 18.1516, lng: 74.5815 },
      subtitle: 'The Sugar & Education Hub',
      climate: {
        bestVisitTime: 'October-March: 15-30°C, pleasant weather',
        avoid: 'April-June (Heat 35-40°C)'
      },
      attractions: [
        'Vidya Pratishthan - Educational campus, modern architecture',
        'Morgaon Ganesh Temple - Ashtavinayak temple, pilgrimage',
        'Bhigwan Bird Sanctuary - Flamingo spotting, bird watching',
        'Sugar Factories - Industrial tours, processing units',
        'Nira River - Scenic river, peaceful environment'
      ],
      localFood: [
        'Puran Poli - ₹40-80, sweet bread specialty',
        'Misal Pav - ₹40-80, local variant',
        'Sugarcane Juice - ₹20-40, fresh from fields',
        'Jaggery Products - ₹50-150, local specialty'
      ],
      economicProfile: ['Sugar Industry', 'Education', 'Agriculture', 'Cooperative Movement']
    },
    {
      _id: '14',
      name: 'Panchgani',
      localName: 'पंचगनी',
      tier: 3,
      population: 16422,
      area: 12.5,
      elevation: 1334,
      coordinates: { lat: 17.9242, lng: 73.8017 },
      subtitle: 'The Table Land & Strawberry Hills',
      climate: {
        bestVisitTime: 'October-June: 15-28°C, cool hill station',
        strawberrySeason: 'December-May: Fresh strawberries'
      },
      attractions: [
        'Table Land - Flat mountain top, horse riding, scenic views',
        'Parsi Point - Valley views, sunset point',
        'Sydney Point - Krishna valley views, photography',
        'Strawberry Farms - Seasonal tours, fresh picking',
        'Mapro Garden - Strawberry products, food court'
      ],
      localFood: [
        'Fresh Strawberries - ₹100-200/kg, seasonal specialty',
        'Strawberry Ice Cream - ₹50-100, Mapro famous',
        'Corn on Cob - ₹30-50, hill station special',
        'Mulberry Juice - ₹40-80, seasonal drink'
      ],
      economicProfile: ['Tourism', 'Strawberry Farming', 'Food Processing', 'Hill Resort']
    },
    {
      _id: '15',
      name: 'Solapur',
      localName: 'सोलापूर',
      tier: 2,
      population: 951118,
      area: 147.5,
      elevation: 458,
      coordinates: { lat: 17.6599, lng: 75.9064 },
      subtitle: 'The Textile & Spiritual Center',
      climate: {
        bestVisitTime: 'October-March: 15-30°C, pleasant weather',
        avoid: 'April-June (Heat 38-42°C, very hot)'
      },
      attractions: [
        'Siddheshwar Temple - Ancient Shiva temple, spiritual significance',
        'Akkalkot Swami Samarth Temple - Pilgrimage site, devotee center',
        'Bhuikot Fort - Historical fort, architectural heritage',
        'Great Indian Bustard Sanctuary - Rare bird conservation',
        'Textile Mills - Industrial heritage, handloom tours'
      ],
      localFood: [
        'Sollapuri Shenga Chutney - ₹30-50, peanut chutney specialty',
        'Misal Pav - ₹40-80, local spicy variant',
        'Puran Poli - ₹40-80, festival sweet',
        'Bhel Puri - ₹20-40, evening snack'
      ],
      economicProfile: ['Textiles', 'Handloom', 'Agriculture', 'Pilgrimage Tourism']
    }
  ];

  private static streetFood = [
    {
      _id: '1',
      name: 'Vada Pav',
      localNames: { marathi: 'वडा पाव', hindi: 'वड़ा पाव', pronunciation: 'Vada Pav' },
      category: 'breakfast',
      mealTime: 'breakfast',
      culturalStory: 'Created in 1966 by Ashok Vaidya near Dadar station as affordable meal for mill workers. Known as Mumbai\'s burger, it represents the city\'s working-class spirit and Maharashtra\'s identity.',
      historicalOrigin: {
        period: '1960s',
        story: 'Working-class meal invented for Mumbai mill workers',
        originalCommunity: 'Mill workers',
        culturalInfluences: ['Marathi', 'Working-class']
      },
      priceRange: { min: 15, max: 30, currency: 'INR' },
      spiceLevel: 'medium',
      spiceRating: 5,
      bestTime: 'Morning (7-10 AM) for fresh batches',
      optimalHours: { start: '07:00', end: '10:00' },
      famousVendors: [
        'Lakshmi Vada Pav (Fountain, Pune) - 40+ years legacy',
        'Railway Station vendors - Authentic Mumbai experience',
        'Every street corner in Mumbai - Universal availability'
      ],
      nutritionalInfo: 'High carbs, moderate protein, 200-250 calories, deep-fried',
      ingredients: {
        primary: ['Potato', 'Gram flour', 'Pav bread'],
        spices: ['Green chilies', 'Ginger', 'Turmeric', 'Mustard seeds'],
        allergens: ['Gluten', 'May contain nuts']
      },
      preparation: {
        method: 'Deep-fried potato fritter in spiced gram flour batter',
        difficulty: 'simple',
        cookingTime: 15
      },
      eatingEtiquette: 'Crumble pav, dip in chutney, eat with hands, pair with chai',
      orderingPhrase: {
        marathi: 'Ek vada pav aani ek chai',
        hindi: 'Ek vada pav aur ek chai',
        english: 'One vada pav and one tea'
      },
      dietaryInfo: {
        vegetarian: true,
        vegan: false,
        glutenFree: false,
        dairyFree: true
      },
      cities: ['Mumbai', 'Pune', 'All Maharashtra'],
      signature: true,
      tags: ['mumbai-special', 'street-food', 'affordable', 'popular', 'working-class', 'maharashtra-identity']
    },
    {
      _id: '2',
      name: 'Misal Pav',
      localNames: { marathi: 'मिसळ पाव', hindi: 'मिसल पाव', pronunciation: 'Misal Pav' },
      category: 'breakfast',
      mealTime: 'breakfast',
      culturalStory: 'Pune\'s signature dish and pride, represents the city\'s love for spicy food. Each region has its variant - Pune, Kolhapur, Mumbai styles differ in spice levels. Defines Pune\'s identity as daily breakfast ritual.',
      historicalOrigin: {
        period: '1960s',
        story: 'Maharashtrian breakfast staple, became Pune\'s cultural identity',
        originalCommunity: 'Brahmin community, now universal',
        culturalInfluences: ['Marathi', 'Pune culture']
      },
      priceRange: { min: 40, max: 80, currency: 'INR' },
      spiceLevel: 'very-hot',
      spiceRating: 8,
      bestTime: 'Breakfast (6-8 AM) when fresh from morning batches',
      optimalHours: { start: '06:00', end: '11:00' },
      famousVendors: [
        'Bedekar (Fountain area, 40+ years) - Institution',
        'Anurag (Multiple locations) - Spice level champion',
        'Hardikar (Tilak Road) - Original recipe'
      ],
      nutritionalInfo: 'High protein (sprouts), fiber-rich, 400-500 calories, very spicy',
      ingredients: {
        primary: ['Sprouted beans', 'Pav bread', 'Chivda (crispy snack)'],
        spices: ['Red chilies', 'Garam masala', 'Turmeric', 'Coriander'],
        allergens: ['Gluten', 'May contain nuts in chivda']
      },
      preparation: {
        method: 'Spicy sprouted bean curry with crispy toppings',
        difficulty: 'moderate',
        cookingTime: 30
      },
      eatingEtiquette: 'Mix misal thoroughly, add chivda before eating, traditional earthen bowl, have buttermilk ready for spice',
      orderingPhrase: {
        marathi: 'Mala ek misal thai, thode kam mirch',
        hindi: 'Ek misal pav, kam mirch',
        english: 'One misal pav, less spice'
      },
      dietaryInfo: {
        vegetarian: true,
        vegan: true,
        glutenFree: false,
        dairyFree: true
      },
      variants: [
        'Pune Style - Medium spice, balanced flavors',
        'Kolhapur Style - Extra spicy, red color',
        'Mumbai Style - Milder, more gravy'
      ],
      festivalConnection: 'Before Ganesh Chaturthi, New Year traditions',
      cities: ['Pune', 'Aurangabad', 'All Maharashtra'],
      signature: true,
      regionalPride: true,
      tags: ['pune-special', 'spicy', 'nutritious', 'protein-rich', 'breakfast', 'cultural-identity']
    },
    {
      _id: '3',
      name: 'Pav Bhaji',
      localNames: { marathi: 'पाव भाजी', hindi: 'पाव भाजी', pronunciation: 'Pav Bhaji' },
      category: 'breakfast',
      mealTime: 'breakfast',
      culturalStory: 'Mumbai street food icon, created for textile mill workers who needed quick, filling meals. Street food evolution, now iconic Mumbai breakfast and global favorite.',
      historicalOrigin: {
        period: '1960s',
        story: 'Street food evolution for mill workers',
        originalCommunity: 'Mill workers',
        culturalInfluences: ['Mumbai street culture']
      },
      priceRange: { min: 30, max: 50, currency: 'INR' },
      spiceLevel: 'medium',
      spiceRating: 6,
      bestTime: 'Morning (6-9 AM) for fresh preparation',
      optimalHours: { start: '06:00', end: '09:00' },
      famousVendors: [
        'Street vendors everywhere - Universal availability',
        'Morning stalls - Dedicated breakfast vendors',
        'Market areas - Traditional preparation'
      ],
      nutritionalInfo: 'Mixed vegetables, butter-rich, spicy, 300-400 calories',
      ingredients: {
        primary: ['Mixed vegetables', 'Pav bread', 'Butter'],
        spices: ['Pav bhaji masala', 'Red chilies', 'Ginger-garlic'],
        allergens: ['Gluten', 'Dairy (butter)']
      },
      preparation: {
        method: 'Spiced mashed vegetable curry with buttered pav',
        difficulty: 'moderate',
        cookingTime: 25
      },
      eatingEtiquette: 'Dip pav in curry, butter adds richness, squeeze lemon',
      orderingPhrase: {
        marathi: 'Ek pav bhaji, thoda kam mirch',
        hindi: 'Ek pav bhaji, kam mirch',
        english: 'One pav bhaji, less spice'
      },
      dietaryInfo: {
        vegetarian: true,
        vegan: false,
        glutenFree: false,
        dairyFree: false
      },
      cities: ['Mumbai', 'All Maharashtra'],
      signature: true,
      tags: ['mumbai-special', 'street-food', 'rich', 'satisfying', 'breakfast']
    },
    {
      _id: '4',
      name: 'Bhel Puri',
      localNames: { marathi: 'भेळ पुरी', hindi: 'भेल पुरी', pronunciation: 'Bhel Puri' },
      category: 'evening-snack',
      mealTime: 'evening-snack',
      culturalStory: 'Mumbai beach favorite, evolved from Gujarati influence. Perfect evening snack while watching sunset at Juhu or Marine Drive. Iconic evening snack and market gathering tradition.',
      historicalOrigin: {
        period: 'Early 20th century',
        story: 'Gujarati-Maharashtrian fusion',
        originalCommunity: 'Gujarati influence',
        culturalInfluences: ['Gujarati', 'Mumbai beach culture']
      },
      priceRange: { min: 20, max: 40, currency: 'INR' },
      spiceLevel: 'mild-medium',
      spiceRating: 4,
      bestTime: 'Evening (4-6 PM) chai break',
      optimalHours: { start: '16:00', end: '18:00' },
      famousVendors: [
        'Juhu Beach vendors - Authentic beach experience',
        'Marine Drive - Beach-side tradition',
        'Market stalls - Vendor areas'
      ],
      nutritionalInfo: 'Low calories (150-200), high fiber, light snack, fresh vegetables',
      ingredients: {
        primary: ['Puffed rice', 'Sev', 'Onions', 'Tomatoes'],
        spices: ['Tamarind chutney', 'Green chutney', 'Lemon'],
        allergens: ['May contain nuts in sev']
      },
      preparation: {
        method: 'Mixed puffed rice with vegetables and chutneys',
        difficulty: 'simple',
        cookingTime: 5
      },
      eatingEtiquette: 'Eat immediately after mixing (crispiness key), small bites, use spoon',
      orderingPhrase: {
        marathi: 'Ek bhel puri dey, thode jara extra chutney',
        hindi: 'Ek bhel puri, extra chutney',
        english: 'One bhel puri, extra chutney'
      },
      dietaryInfo: {
        vegetarian: true,
        vegan: true,
        glutenFree: true,
        dairyFree: true
      },
      cities: ['Mumbai', 'All Maharashtra'],
      signature: false,
      tags: ['mumbai-special', 'beach-food', 'light', 'evening-snack', 'refreshing', 'market-tradition']
    },
    {
      _id: '5',
      name: 'Saoji Cuisine',
      localNames: { marathi: 'साओजी खाना', hindi: 'साओजी खाना', pronunciation: 'Saoji Khana' },
      category: 'regional-specialty',
      mealTime: 'lunch',
      culturalStory: 'Nagpur\'s signature cuisine from Saoji community\'s traditional cooking. Regional pride, warrior traditions, family recipes passed down generations. Known for extreme spice levels that challenge even spice lovers.',
      historicalOrigin: {
        period: 'Ancient warrior traditions',
        story: 'Saoji community\'s traditional warrior food',
        originalCommunity: 'Saoji community',
        culturalInfluences: ['Nagpur warrior culture', 'Traditional Marathi']
      },
      priceRange: { min: 150, max: 300, currency: 'INR' },
      spiceLevel: 'extremely-hot',
      spiceRating: 10,
      bestTime: 'Lunch & dinner, winter (heavy food, warming spices)',
      optimalHours: { start: '12:00', end: '15:00' },
      famousVendors: [
        'Saoji family establishments - Traditional restaurants',
        'Nagpur specialty restaurants - Authentic preparation',
        'Family restaurants - Traditional recipes'
      ],
      nutritionalInfo: 'High protein, very spicy, 500-700 calories, warming spices',
      ingredients: {
        primary: ['Mutton/Chicken', 'Traditional spices', 'Rice/Roti'],
        spices: ['Red chilies', 'Garam masala', 'Traditional Saoji spices'],
        allergens: ['None typically, but very spicy']
      },
      preparation: {
        method: 'Spicy meat-based curry with traditional Marathi preparation',
        difficulty: 'complex',
        cookingTime: 60
      },
      eatingEtiquette: 'Served with rice/roti, communal style, appreciate spice intensity, have cooling drinks ready',
      orderingPhrase: {
        marathi: 'Ek mutton saoji rasa aur bhaat',
        hindi: 'Ek mutton saoji aur chawal',
        english: 'Mutton saoji with rice'
      },
      dietaryInfo: {
        vegetarian: false,
        vegan: false,
        glutenFree: true,
        dairyFree: true
      },
      festivalConnection: 'Wedding traditions, special occasions',
      cities: ['Nagpur'],
      signature: true,
      regionalPride: true,
      tags: ['nagpur-special', 'extremely-spicy', 'meat-specialty', 'challenge-food', 'warrior-tradition', 'family-recipes']
    },
    {
      _id: '6',
      name: 'Kolhapuri Tambda Rassa',
      localNames: { marathi: 'कोल्हापुरी तांबडा रस्सा', hindi: 'कोल्हापुरी तांबडा रस्सा', pronunciation: 'Kolhapuri Tambda Rassa' },
      category: 'regional-specialty',
      mealTime: 'lunch',
      culturalStory: 'Kolhapur\'s signature red spicy curry made with dried red chilies. Kolhapur\'s culinary identity, warrior community food, wrestling culture connection. Royal kitchen recipes from Maratha courts.',
      historicalOrigin: {
        period: 'Maratha royal period',
        story: 'Royal kitchen recipes, warrior food heritage',
        originalCommunity: 'Marathi warrior communities',
        culturalInfluences: ['Kolhapur royal cuisine', 'Maratha heritage']
      },
      priceRange: { min: 100, max: 250, currency: 'INR' },
      spiceLevel: 'very-hot',
      spiceRating: 9,
      bestTime: 'Lunch & dinner, winter (heavy food, warming spices)',
      optimalHours: { start: '12:00', end: '15:00' },
      famousVendors: [
        'Kolhapur city restaurants - Family establishments',
        'Traditional restaurants - Authentic recipes',
        'Wedding caterers - Festive preparation'
      ],
      nutritionalInfo: 'High protein, rich in spices, 400-600 calories, very spicy',
      ingredients: {
        primary: ['Dried red chilies', 'Meat/Vegetables', 'Traditional spices'],
        spices: ['Kolhapuri red chilies', 'Garam masala', 'Traditional spices'],
        allergens: ['Very spicy - not suitable for sensitive stomachs']
      },
      preparation: {
        method: 'Red spicy curry made with dried red chilies',
        difficulty: 'complex',
        cookingTime: 45
      },
      eatingEtiquette: 'Thick gravy, bread/rice base, meant for serious spice lovers, have cooling drinks',
      orderingPhrase: {
        marathi: 'Ek Kolhapuri rassa, bhaat saath',
        hindi: 'Ek Kolhapuri curry, chawal ke saath',
        english: 'Kolhapuri curry with rice'
      },
      dietaryInfo: {
        vegetarian: false,
        vegan: false,
        glutenFree: true,
        dairyFree: true
      },
      festivalConnection: 'Wedding feasts, special occasions',
      cities: ['Kolhapur'],
      signature: true,
      regionalPride: true,
      tags: ['kolhapur-special', 'royal-cuisine', 'very-spicy', 'traditional', 'maratha-heritage', 'warrior-food']
    },
    {
      _id: '7',
      name: 'Alphonso Mangoes',
      localNames: { marathi: 'आल्फान्सो आंबा', hindi: 'आल्फान्सो आम', pronunciation: 'Alphonso Amba' },
      category: 'seasonal',
      mealTime: 'seasonal-specialty',
      culturalStory: 'Ratnagiri\'s world-famous premium mango variety, king of mangoes. Portuguese origin from 17th century, now Ratnagiri pride and seasonal luxury. World\'s best mango variety.',
      historicalOrigin: {
        period: '17th century',
        story: 'Portuguese origin, now Ratnagiri specialty',
        originalCommunity: 'Portuguese influence, local farmers',
        culturalInfluences: ['Portuguese', 'Coastal Maharashtra']
      },
      priceRange: { min: 80, max: 200, currency: 'INR per kg' },
      spiceLevel: 'sweet',
      spiceRating: 0,
      bestTime: 'March-June (harvest season, May peak)',
      seasonalAvailability: {
        peakSeason: 'March-June',
        harvestMonths: ['March', 'April', 'May', 'June'],
        qualityIndicators: ['Golden color', 'Sweet aroma', 'Soft texture']
      },
      famousVendors: [
        'Ratnagiri markets - Direct from farms',
        'Local farms - Organic specialty',
        'Seasonal vendors - Premium quality'
      ],
      nutritionalInfo: 'High vitamins, natural sugars, 60-70 calories per 100g, seasonal luxury',
      ingredients: {
        primary: ['Fresh Alphonso mangoes'],
        spices: ['Natural sweetness'],
        allergens: ['None typically']
      },
      preparation: {
        method: 'Fresh consumption, juice, mango-based dishes',
        difficulty: 'simple',
        cookingTime: 0
      },
      eatingEtiquette: 'Fresh consumption, juice preparation, seasonal indulgence',
      orderingPhrase: {
        marathi: 'Ratnagiri che alphonso amba',
        hindi: 'Ratnagiri ke alphonso aam',
        english: 'Ratnagiri Alphonso mangoes'
      },
      dietaryInfo: {
        vegetarian: true,
        vegan: true,
        glutenFree: true,
        dairyFree: true
      },
      cities: ['Ratnagiri', 'Sindhudurg region'],
      signature: true,
      regionalPride: true,
      tags: ['ratnagiri-famous', 'seasonal-luxury', 'world-best', 'premium-mango', 'portuguese-origin', 'coastal-specialty']
    },
    {
      _id: '8',
      name: 'Fresh Seafood Curry',
      localNames: { marathi: 'समुद्री खाना', hindi: 'समुद्री खाना', pronunciation: 'Samudri Khana' },
      category: 'coastal',
      mealTime: 'lunch',
      culturalStory: 'Coastal fishing tradition from Mumbai, Alibaug, Ratnagiri. Fresh catch from Arabian Sea, authentic coastal flavor representing Mumbai fishing heritage and coastal culture.',
      historicalOrigin: {
        period: 'Ancient coastal traditions',
        story: 'Coastal fishing communities\' traditional food',
        originalCommunity: 'Fishing communities (Koli)',
        culturalInfluences: ['Coastal Maharashtra', 'Fishing traditions']
      },
      priceRange: { min: 200, max: 500, currency: 'INR' },
      spiceLevel: 'medium',
      spiceRating: 6,
      bestTime: 'Lunch & dinner for fresh catch',
      optimalHours: { start: '12:00', end: '21:00' },
      famousVendors: [
        'Bandra coastal restaurants - Fresh catch',
        'Mahim fishing areas - Authentic preparation',
        'Colaba coastal areas - Traditional cooking'
      ],
      nutritionalInfo: 'High protein, fresh catch, 300-400 calories, omega-3 rich',
      ingredients: {
        primary: ['Fresh fish/crab/lobster', 'Coconut', 'Coastal spices'],
        spices: ['Kokum', 'Coconut', 'Red chilies', 'Turmeric'],
        allergens: ['Seafood', 'May contain shellfish']
      },
      preparation: {
        method: 'Grilled or curried fish/crab/lobster with coastal spices',
        difficulty: 'moderate',
        cookingTime: 30
      },
      eatingEtiquette: 'With rice or roti, enjoy the freshness, coastal dining experience',
      orderingPhrase: {
        marathi: 'Taja machli curry',
        hindi: 'Taza machli curry',
        english: 'Fresh fish curry'
      },
      dietaryInfo: {
        vegetarian: false,
        vegan: false,
        glutenFree: true,
        dairyFree: true
      },
      cities: ['Mumbai', 'Alibaug', 'Ratnagiri', 'All coastal areas'],
      signature: false,
      tags: ['coastal-specialty', 'fresh-catch', 'mumbai-fishing-heritage', 'authentic-flavor', 'protein-rich']
    }
  ];

  // Enhanced methods for comprehensive food guide
  static async getStreetFood() {
    return this.streetFood;
  }

  static async getStreetFoodById(id: string) {
    return this.streetFood.find(food => food._id === id);
  }

  static async getFoodsByCity(cityName: string) {
    return this.streetFood.filter(food => 
      food.cities.some(city => city.toLowerCase().includes(cityName.toLowerCase()))
    );
  }

  static async getFoodsByMealTime(mealTime: string) {
    return this.streetFood.filter(food => food.mealTime === mealTime);
  }

  static async getFoodsByCategory(category: string) {
    return this.streetFood.filter(food => food.category === category);
  }

  static async getFoodsBySpiceLevel(spiceLevel: string) {
    return this.streetFood.filter(food => food.spiceLevel === spiceLevel);
  }

  static async getSignatureFoods() {
    return this.streetFood.filter(food => food.signature === true);
  }

  static async getFoodsByDietaryRestriction(restriction: string) {
    return this.streetFood.filter(food => {
      switch(restriction.toLowerCase()) {
        case 'vegetarian':
          return food.dietaryInfo.vegetarian;
        case 'vegan':
          return food.dietaryInfo.vegan;
        case 'gluten-free':
          return food.dietaryInfo.glutenFree;
        case 'dairy-free':
          return food.dietaryInfo.dairyFree;
        default:
          return false;
      }
    });
  }

  static async getSeasonalFoods() {
    return this.streetFood.filter(food => food.category === 'seasonal');
  }

  static async getFoodsByRegionalPride() {
    return this.streetFood.filter(food => food.regionalPride === true);
  }

  static async searchFoodsByIngredient(ingredient: string) {
    return this.streetFood.filter(food => 
      food.ingredients.primary.some(ing => 
        ing.toLowerCase().includes(ingredient.toLowerCase())
      )
    );
  }

  static async getFoodCulturalStories() {
    return this.streetFood.map(food => ({
      id: food._id,
      name: food.name,
      culturalStory: food.culturalStory,
      historicalOrigin: food.historicalOrigin,
      cities: food.cities
    }));
  }

  static async getFoodsByPriceRange(minPrice: number, maxPrice: number) {
    return this.streetFood.filter(food => 
      food.priceRange.min >= minPrice && food.priceRange.max <= maxPrice
    );
  }

  private static translations = [
    {
      _id: '1',
      englishPhrase: 'Hello, how are you?',
      marathiTranslation: 'नमस्कार, तुम्ही कसे आहात?',
      hindiTranslation: 'नमस्ते, आप कैसे हैं?',
      pronunciation: {
        marathi: 'Namaskar, tumhi kase ahat?',
        hindi: 'Namaste, aap kaise hain?'
      },
      category: 'greeting',
      context: 'Formal greeting used in daily interactions, shows respect',
      tone: 'formal'
    },
    {
      _id: '2',
      englishPhrase: 'How much does this cost?',
      marathiTranslation: 'याची किंमत किती आहे?',
      hindiTranslation: 'इसकी कीमत कितनी है?',
      pronunciation: {
        marathi: 'Yachi kimmat kiti ahe?',
        hindi: 'Iski keemat kitni hai?'
      },
      category: 'market',
      context: 'Essential phrase for shopping and bargaining in markets',
      tone: 'neutral'
    },
    {
      _id: '3',
      englishPhrase: 'This is very tasty!',
      marathiTranslation: 'हे खूप चविष्ट आहे!',
      hindiTranslation: 'यह बहुत स्वादिष्ट है!',
      pronunciation: {
        marathi: 'He khoop chavisht ahe!',
        hindi: 'Yeh bahut swadisht hai!'
      },
      category: 'food',
      context: 'Compliment to food vendors or hosts, shows appreciation',
      tone: 'appreciative'
    },
    {
      _id: '4',
      englishPhrase: 'Where is the nearest station?',
      marathiTranslation: 'जवळचे स्टेशन कुठे आहे?',
      hindiTranslation: 'सबसे नजदीकी स्टेशन कहाँ है?',
      pronunciation: {
        marathi: 'Jawalche station kuthe ahe?',
        hindi: 'Sabse najdeeki station kahan hai?'
      },
      category: 'transport',
      context: 'Essential for navigation, especially in Mumbai local trains',
      tone: 'inquiring'
    },
    {
      _id: '5',
      englishPhrase: 'Can you help me?',
      marathiTranslation: 'तुम्ही माझी मदत करू शकता का?',
      hindiTranslation: 'क्या आप मेरी मदद कर सकते हैं?',
      pronunciation: {
        marathi: 'Tumhi majhi madad karu shakta ka?',
        hindi: 'Kya aap meri madad kar sakte hain?'
      },
      category: 'help',
      context: 'Polite way to ask for assistance, universally understood',
      tone: 'polite'
    },
    {
      _id: '6',
      englishPhrase: 'Thank you very much',
      marathiTranslation: 'खूप खूप धन्यवाद',
      hindiTranslation: 'बहुत बहुत धन्यवाद',
      pronunciation: {
        marathi: 'Khoop khoop dhanyawad',
        hindi: 'Bahut bahut dhanyawad'
      },
      category: 'courtesy',
      context: 'Shows gratitude, important in Indian culture',
      tone: 'grateful'
    },
    {
      _id: '7',
      englishPhrase: 'What time does it open?',
      marathiTranslation: 'हे कधी उघडते?',
      hindiTranslation: 'यह कब खुलता है?',
      pronunciation: {
        marathi: 'He kadhi ughadte?',
        hindi: 'Yeh kab khulta hai?'
      },
      category: 'timing',
      context: 'Useful for temples, shops, attractions timing',
      tone: 'inquiring'
    },
    {
      _id: '8',
      englishPhrase: 'I don\'t understand',
      marathiTranslation: 'मला समजत नाही',
      hindiTranslation: 'मुझे समझ नहीं आ रहा',
      pronunciation: {
        marathi: 'Mala samajat nahi',
        hindi: 'Mujhe samajh nahin aa raha'
      },
      category: 'communication',
      context: 'Honest admission when language barrier exists',
      tone: 'confused'
    },
    {
      _id: '9',
      englishPhrase: 'Please speak slowly',
      marathiTranslation: 'कृपया हळू बोला',
      hindiTranslation: 'कृपया धीरे बोलिए',
      pronunciation: {
        marathi: 'Krupaya halu bola',
        hindi: 'Krupaya dheere boliye'
      },
      category: 'communication',
      context: 'Helpful when trying to understand local accent',
      tone: 'requesting'
    },
    {
      _id: '10',
      englishPhrase: 'Is it safe here?',
      marathiTranslation: 'इथे सुरक्षित आहे का?',
      hindiTranslation: 'यहाँ सुरक्षित है क्या?',
      pronunciation: {
        marathi: 'Ithe surakshit ahe ka?',
        hindi: 'Yahan surakshit hai kya?'
      },
      category: 'safety',
      context: 'Important for travelers, especially in unfamiliar areas',
      tone: 'concerned'
    }
  ];

  private static culturalContent = [
    {
      _id: '1',
      region: 'Maharashtra',
      type: 'festival',
      title: 'Ganesh Chaturthi',
      description: 'The most celebrated festival in Maharashtra, honoring Lord Ganesha',
      culturalContext: 'Brings communities together, showcases artistic creativity, 10-day celebration with grand processions',
      practicalGuidance: [
        'Visit during evening aarti (7-9 PM) for best experience',
        'Respect queue systems at popular pandals',
        'Try modak (traditional sweet) offered as prasad',
        'Avoid peak days (1st, 5th, 7th, 11th) for less crowds',
        'Carry water and wear comfortable shoes for long walks'
      ],
      seasonality: 'August-September (Bhadrapada month)',
      duration: '10 days',
      keyLocations: ['Lalbaugcha Raja (Mumbai)', 'Dagdusheth Halwai (Pune)', 'Kasba Ganpati (Pune)'],
      tags: ['festival', 'ganesha', 'community', 'tradition', 'procession']
    },
    {
      _id: '2',
      region: 'Maharashtra',
      type: 'festival',
      title: 'Gudi Padwa',
      description: 'Marathi New Year celebration, marking the beginning of spring season',
      culturalContext: 'Celebrates new beginnings, prosperity, and harvest season. Gudi (flag) symbolizes victory and joy',
      practicalGuidance: [
        'Witness Gudi hoisting ceremony in morning (6-8 AM)',
        'Taste traditional Puran Poli and Shrikhand',
        'Visit decorated homes and community celebrations',
        'Participate in cultural programs and folk dances',
        'Shop for new clothes and traditional items'
      ],
      seasonality: 'March-April (Chaitra month)',
      duration: '1 day',
      keyLocations: ['Throughout Maharashtra', 'Pune (Grand celebrations)', 'Mumbai (Community events)'],
      tags: ['new-year', 'spring', 'harvest', 'prosperity', 'marathi-culture']
    },
    {
      _id: '3',
      region: 'Mumbai',
      type: 'city-culture',
      title: 'Mumbai - The Cosmopolitan Melting Pot',
      description: 'Cultural identity of diversity, entrepreneurship, Bollywood dreams, and modern India',
      culturalContext: 'Hindu, Muslim, Christian, Jain, Zoroastrian, Sikh communities coexist. Values: hardwork, ambition, meritocracy, speed. "Mumbai spirit" - inclusive, accepting, forward-thinking.',
      practicalGuidance: [
        'Greeting: Casual "Hi/Hello" in offices, "Namaste" in religious settings',
        'Dress code: Very casual; jeans/shorts acceptable almost everywhere',
        'Language: English widely spoken, Hindi secondary, Marathi minority',
        'Time management: Punctuality valued in professional settings',
        'Don\'t assume anyone speaks Marathi (despite being Maharashtra)',
        'Don\'t expect everyone to be vegetarian',
        'Don\'t disrespect multiple religions (very sensitive)',
        'Don\'t call Dharavi a "slum" (residents work with pride)'
      ],
      localTraditions: [
        'Dahi Handi (Janmashtami): Young people break earthen pots suspended high',
        'Navratri Garba: Community dance celebrations in specific neighborhoods',
        'Multi-faith festivals: Eid, Christmas, Diwali celebrated together',
        'Street food culture: Integral to identity (vada pav, pav bhaji as institutions)'
      ],
      neighborhoods: [
        'Colaba: Colonial heritage, artist community, bohemian vibes',
        'Bandra: Young, progressive, Bollywood influence, nightlife',
        'Fort: Business hub, corporate culture, formal atmosphere',
        'Dharavi: Entrepreneurial spirit, hardworking communities, authentic Mumbai'
      ],
      tags: ['mumbai', 'cosmopolitan', 'diversity', 'bollywood', 'entrepreneurship']
    },
    {
      _id: '4',
      region: 'Pune',
      type: 'city-culture',
      title: 'Pune - The Cultural & Spiritual Capital',
      description: 'Educational hub with spirituality, culture, innovation, and youthful energy',
      culturalContext: 'Educational hub with multiple universities. Spiritual center for meditation, yoga. Cultural consciousness values literature, art, theater. IT revolution brings innovation.',
      practicalGuidance: [
        'Greeting: "Namaste" formal, "How are you?" casual among friends',
        'Dress code: More conservative than Mumbai (avoid revealing clothes in traditional areas)',
        'Language: Marathi spoken here, Hindi secondary, English among IT workers',
        'Temple respect: Strictly follow dress codes (cover shoulders/knees)',
        'Don\'t disrespect vegetarian choices (cultural identity)',
        'Don\'t be loud in temples or ashrams (respect required)',
        'Don\'t dismiss yoga/meditation as nonsense (deeply valued)'
      ],
      localTraditions: [
        'Aarti at temples: Morning & evening prayers important',
        'Misal Pav heritage: Daily ritual, vendor relationships strong',
        'Osho Ashram culture: International meditation center',
        'Book readings: Literary culture, book clubs, author discussions'
      ],
      communityValues: [
        'Learning mindset: Education, knowledge acquisition highly valued',
        'Spiritual exploration: Open to various spiritual paths',
        'Vegetarian pride: Strong vegetarian culture (80%+ vegetarian)',
        'Simplicity: Despite wealth, simplicity & modesty appreciated'
      ],
      tags: ['pune', 'education', 'spirituality', 'culture', 'osho', 'vegetarian']
    },
    {
      _id: '5',
      region: 'Nashik',
      type: 'city-culture',
      title: 'Nashik - The Pilgrim & Wine Region',
      description: 'Spiritual pilgrimage site with wine culture and sacred river reverence',
      culturalContext: 'One of 4 sacred pilgrimage sites in India. Agricultural community with wine & farming tradition. Conservative values with religious traditions paramount.',
      practicalGuidance: [
        'Greeting: "Namaskar" (formal Marathi), respectful tone with elders',
        'Dress code: Conservative; cover shoulders & knees strictly (pilgrimage town)',
        'Language: Marathi primary, Hindi secondary, English limited',
        'Temple behavior: Strict etiquette; remove shoes, dress modestly',
        'Don\'t mock religious beliefs (very sensitive)',
        'Don\'t disrespect river (treat Godavari as sacred)',
        'Don\'t eat non-vegetarian openly (especially during fasts)'
      ],
      localTraditions: [
        'Maha Shivaratri pilgrimage: Massive gathering, night-long vigil',
        'Godavari worship: Daily prayers at ghats (river bathing areas)',
        'Harvest festivals: Celebrate grape harvest (Sept-Feb season)',
        'Wine festivals: Annual celebrations, vineyard tours'
      ],
      spiritualAspects: [
        'Pilgrimage atmosphere: Spiritual energy, religious chanting common',
        'River spirituality: Godavari seen as deity, morning baths important',
        'Festival intensity: Maha Shivaratri brings millions, spiritual fervor high'
      ],
      tags: ['nashik', 'pilgrimage', 'wine', 'godavari', 'spiritual', 'conservative']
    },
    {
      _id: '6',
      region: 'Aurangabad',
      type: 'city-culture',
      title: 'Aurangabad - The Historical Bridge',
      description: 'Hindu-Muslim harmony with historical consciousness and craft traditions',
      culturalContext: 'Founded by Mughal emperor, Muslim culture influence. Strong Hindu temple culture. Communal harmony with Hindus & Muslims coexisting peacefully for centuries.',
      practicalGuidance: [
        'Greeting: "Namaskar" (Hindu areas), "Salaam" (Muslim areas)',
        'Dress code: Modest; especially important near religious sites',
        'Language: Marathi primary, Hindi common, Urdu in Muslim areas',
        'Don\'t favor one religion over another (sensitive issue)',
        'Don\'t disrespect either temples or mosques',
        'Don\'t eat meat openly during Ramzan/fast periods'
      ],
      localTraditions: [
        'Himroo weaving: Ancient fabric craft, family businesses',
        'Eid celebrations: Massive festive atmosphere (Muslim community large)',
        'Cave worship: Spiritual reverence for ancient caves',
        'Community Iftar: During Ramzan, public feasting traditions'
      ],
      culturalHarmony: [
        'Religious tolerance: Multiple faiths respected deeply',
        'Artisan pride: Weavers maintain generational craft traditions',
        'Communal harmony: Neighborhoods mixed, shared festivals common'
      ],
      tags: ['aurangabad', 'hindu-muslim-harmony', 'himroo', 'caves', 'crafts', 'tolerance']
    },
    {
      _id: '7',
      region: 'Nagpur',
      type: 'city-culture',
      title: 'Nagpur - The Wrestling & Orange Capital',
      description: 'Wrestling tradition, sports consciousness, and Dr. Ambedkar legacy',
      culturalContext: 'Wrestling schools (Akhadas) produce national champions. Orange capital with agricultural pride. Dr. Ambedkar legacy with Buddhist conversion site importance.',
      practicalGuidance: [
        'Greeting: Casual "Namaste" or "Hi", sports terminology common',
        'Language: Hindi, Marathi equally spoken, English in educated circles',
        'Wrestling respect: Watch matches respectfully, understand technique',
        'Don\'t disrespect wrestling tradition (cultural identity)',
        'Don\'t mock physical fitness (highly valued)',
        'Don\'t disrespect Ambedkar (revered figure)'
      ],
      localTraditions: [
        'Wrestling tournaments: Year-round, community celebrations',
        'Orange harvest celebration: Sept-Feb season, local pride',
        'Deekshabhoomi pilgrimages: Buddhist site, conversion anniversary',
        'Akhada culture: Wrestling schools as community centers'
      ],
      communityValues: [
        'Physical fitness: Wrestling, exercise highly valued',
        'Martial discipline: Warrior mentality, fighting spirit',
        'Egalitarianism: Ambedkar\'s social equality message influential'
      ],
      tags: ['nagpur', 'wrestling', 'oranges', 'ambedkar', 'buddhist', 'sports', 'akhada']
    },
    {
      _id: '8',
      region: 'Kolhapur',
      type: 'city-culture',
      title: 'Kolhapur - The Warrior Kingdom',
      description: 'Warrior heritage, wrestling dominance, and spice culture with palace traditions',
      culturalContext: 'Royal kingdom with warrior traditions paramount. Wrestling dominance with multiple Olympic wrestlers. Spice & flavor with Kolhapuri cuisine famous for heat.',
      practicalGuidance: [
        'Greeting: Formal "Namaskar", respectful of elder wrestlers',
        'Language: Marathi primary, Hindi secondary, English limited',
        'Wrestling respect: Watch matches silently, understand techniques',
        'Food culture: Expect spicy dishes; refusing seen as weakness',
        'Don\'t disrespect wrestlers (cultural heroes)',
        'Don\'t show fear of spice (weakness indication)',
        'Don\'t question spice levels of food (eat what\'s given)'
      ],
      localTraditions: [
        'Wrestling tournaments: Annual events, community gatherings',
        'Mahalakshmi Temple fair: Annual pilgrimage, crowded celebrations',
        'Tambda Rassa feasts: Weddings & celebrations feature spicy curry',
        'Martial discipline: Wrestling training starts young, family tradition'
      ],
      warriorCulture: [
        'Warrior mentality: Strength, courage, fighting spirit valued',
        'Wrestling as religion: Training camps more important than schools',
        'Spice tolerance: Heat-level in food seen as strength indicator'
      ],
      tags: ['kolhapur', 'warrior', 'wrestling', 'spicy-food', 'palace', 'martial-arts']
    },
    {
      _id: '9',
      region: 'Maharashtra',
      type: 'custom',
      title: 'Temple Etiquette',
      description: 'Proper behavior and customs when visiting Hindu temples',
      culturalContext: 'Temples are sacred spaces requiring respect, cleanliness, and appropriate conduct',
      practicalGuidance: [
        'Remove shoes before entering temple premises',
        'Dress modestly - cover shoulders and legs',
        'Maintain silence or speak softly inside',
        'Don\'t point feet towards deity or touch idols',
        'Photography may be restricted - ask permission',
        'Offer prayers with folded hands (Namaste)',
        'Accept prasad (blessed food) with both hands'
      ],
      applicableLocations: ['All Hindu temples', 'Siddhivinayak (Mumbai)', 'Dagdusheth Halwai (Pune)'],
      tags: ['temple', 'etiquette', 'respect', 'religious', 'customs']
    },
    {
      _id: '10',
      region: 'Maharashtra',
      type: 'custom',
      title: 'Market Bargaining',
      description: 'Art of negotiating prices in local markets and with street vendors',
      culturalContext: 'Bargaining is expected and part of the shopping experience, shows engagement with local culture',
      practicalGuidance: [
        'Start with 50-60% of quoted price',
        'Be polite but firm in negotiations',
        'Walk away if price doesn\'t match - often brings better offers',
        'Buy multiple items for better deals',
        'Learn basic numbers in Marathi/Hindi',
        'Compare prices at 2-3 vendors before buying',
        'Fixed price shops don\'t allow bargaining'
      ],
      applicableLocations: ['Crawford Market (Mumbai)', 'Laxmi Road (Pune)', 'Street vendors', 'Local markets'],
      tags: ['shopping', 'bargaining', 'market', 'negotiation', 'local-culture']
    },
    {
      _id: '11',
      region: 'Maharashtra',
      type: 'etiquette',
      title: 'Dining Customs',
      description: 'Traditional eating habits and table manners in Maharashtrian culture',
      culturalContext: 'Food is sacred, sharing meals creates bonds, traditional eating often done with hands',
      practicalGuidance: [
        'Wash hands before and after eating',
        'Eat with right hand only (left considered unclean)',
        'Don\'t waste food - take only what you can finish',
        'Wait for elders to start eating first',
        'Compliment the food to show appreciation',
        'In traditional settings, sit cross-legged on floor',
        'Don\'t touch serving spoons with used plates'
      ],
      applicableLocations: ['Traditional restaurants', 'Home invitations', 'Community feasts', 'Wedding meals'],
      tags: ['dining', 'food-etiquette', 'traditional', 'respect', 'customs']
    },
    {
      _id: '12',
      region: 'Maharashtra',
      type: 'festival',
      title: 'Diwali',
      description: 'Festival of lights, celebrating victory of light over darkness',
      culturalContext: 'Five-day celebration with each day having specific significance, involves entire community',
      practicalGuidance: [
        'Witness Lakshmi Puja on main day (evening)',
        'Enjoy fireworks displays (evening 7-10 PM)',
        'Taste variety of sweets and snacks',
        'Visit decorated homes and markets',
        'Shop for new clothes and gifts',
        'Be cautious of air pollution from fireworks',
        'Participate in community celebrations'
      ],
      seasonality: 'October-November (Kartik month)',
      duration: '5 days',
      keyLocations: ['Throughout Maharashtra', 'Mumbai (Grand celebrations)', 'Pune (Traditional style)'],
      tags: ['lights', 'prosperity', 'sweets', 'fireworks', 'family-celebration']
    }
  ];

  static async getCities() {
    return this.cities;
  }

  static async getCityById(id: string) {
    return this.cities.find(city => city._id === id);
  }

  static async getCityByName(name: string) {
    return this.cities.find(city => city.name.toLowerCase() === name.toLowerCase());
  }

  static async getTranslations() {
    return this.translations;
  }

  static async getTranslationsByCategory(category: string) {
    return this.translations.filter(t => t.category === category);
  }

  static async getCulturalContent() {
    return this.culturalContent;
  }

  static async getCulturalContentByType(type: string) {
    return this.culturalContent.filter(c => c.type === type);
  }

  // Enhanced search with comprehensive food data
  static async searchAll(query: string) {
    const lowerQuery = query.toLowerCase();
    return {
      cities: this.cities.filter(c => 
        c.name.toLowerCase().includes(lowerQuery) ||
        c.localName?.includes(query) ||
        c.subtitle?.toLowerCase().includes(lowerQuery) ||
        c.economicProfile.some(profile => profile.toLowerCase().includes(lowerQuery))
      ),
      food: this.streetFood.filter(f => 
        f.name.toLowerCase().includes(lowerQuery) ||
        f.culturalStory.toLowerCase().includes(lowerQuery) ||
        f.category.toLowerCase().includes(lowerQuery) ||
        f.cities.some(city => city.toLowerCase().includes(lowerQuery)) ||
        f.tags.some(tag => tag.toLowerCase().includes(lowerQuery)) ||
        f.ingredients.primary.some(ing => ing.toLowerCase().includes(lowerQuery))
      ),
      translations: this.translations.filter(t => 
        t.englishPhrase.toLowerCase().includes(lowerQuery) ||
        t.marathiTranslation.includes(query) ||
        t.hindiTranslation.includes(query) ||
        t.category.toLowerCase().includes(lowerQuery) ||
        t.context.toLowerCase().includes(lowerQuery)
      ),
      cultural: this.culturalContent.filter(c => 
        c.title.toLowerCase().includes(lowerQuery) ||
        c.description.toLowerCase().includes(lowerQuery) ||
        c.type.toLowerCase().includes(lowerQuery) ||
        c.tags.some(tag => tag.toLowerCase().includes(lowerQuery))
      )
    };
  }

  // Comprehensive food guide specific methods
  static async getComprehensiveFoodGuide() {
    return {
      totalFoods: this.streetFood.length,
      cities: [...new Set(this.streetFood.flatMap(f => f.cities))],
      categories: [...new Set(this.streetFood.map(f => f.category))],
      mealTimes: [...new Set(this.streetFood.map(f => f.mealTime))],
      spiceLevels: [...new Set(this.streetFood.map(f => f.spiceLevel))],
      signatureFoods: this.streetFood.filter(f => f.signature).length,
      regionalPrideFoods: this.streetFood.filter(f => f.regionalPride).length,
      vegetarianOptions: this.streetFood.filter(f => f.dietaryInfo.vegetarian).length,
      veganOptions: this.streetFood.filter(f => f.dietaryInfo.vegan).length
    };
  }

  static async getFoodRecommendations(preferences: {
    spiceLevel?: string;
    dietaryRestriction?: string;
    mealTime?: string;
    city?: string;
    priceRange?: { min: number; max: number };
  }) {
    let filtered = this.streetFood;

    if (preferences.spiceLevel) {
      filtered = filtered.filter(f => f.spiceLevel === preferences.spiceLevel);
    }

    if (preferences.dietaryRestriction) {
      filtered = filtered.filter(f => {
        switch(preferences.dietaryRestriction!.toLowerCase()) {
          case 'vegetarian': return f.dietaryInfo.vegetarian;
          case 'vegan': return f.dietaryInfo.vegan;
          case 'gluten-free': return f.dietaryInfo.glutenFree;
          case 'dairy-free': return f.dietaryInfo.dairyFree;
          default: return true;
        }
      });
    }

    if (preferences.mealTime) {
      filtered = filtered.filter(f => f.mealTime === preferences.mealTime);
    }

    if (preferences.city) {
      filtered = filtered.filter(f => 
        f.cities.some(city => city.toLowerCase().includes(preferences.city!.toLowerCase()))
      );
    }

    if (preferences.priceRange) {
      filtered = filtered.filter(f => 
        f.priceRange.min >= preferences.priceRange!.min && 
        f.priceRange.max <= preferences.priceRange!.max
      );
    }

    return filtered;
  }
}