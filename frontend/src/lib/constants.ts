// Metro Line Station Orders
export const PURPLE_LINE_STATIONS = [
  "Challaghatta", "Kengeri", "Kengeri Bus Terminal", "Pattanagere", "Jnanabharathi", 
  "Rajarajeshwari Nagar", "Nayandahalli", "Mysuru Road", "Deepanjali Nagar", "Attiguppe", 
  "Vijayanagar", "Hosahalli", "Magadi Road", "City Railway Station", "Majestic", 
  "Central College", "Vidhana Soudha", "Cubbon Park", "MG Road", "Trinity", "Halasuru", 
  "Indiranagar", "Swami Vivekananda Road", "Baiyappanahalli", "Benniganahalli", 
  "Krishnarajapuram", "Mahadevapura", "Garudacharapalya", "Hoodi", "Sitharama Palya", 
  "Kundalahalli", "Nallurhalli", "Sri Sathya Sai Hospital", "Pattandur Agrahara", 
  "Kadugodi Tree Park", "Hopefarm Channasandra", "Whitefield (Kadugodi)"
];

export const GREEN_LINE_STATIONS = [
  "Nagasandra", "Dasarahalli", "Jalahalli", "Peenya Industry", "Peenya", 
  "Goraguntepalya", "Yeshwanthpur", "Sandal Soap Factory", "Mahalakshmi", "Rajajinagar", 
  "Kuvempu Road", "Srirampura", "Sampige Road", "Majestic", "Chickpete", "KR Market", 
  "National College", "Lalbagh", "South End Circle", "Jayanagar", "RV Road", 
  "Banashankari", "J P Nagar", "Yelachenahalli", "Konanakunte Cross", "Doddakallasandra", 
  "Vajarahalli", "Talaghattapura", "Silk Institute"
];

export const YELLOW_LINE_STATIONS = [
  "RV Road", "Jayadeva Hospital", "BTM Layout", "Central Silk Board", "Bommanahalli", 
  "Hongasandra", "Kudlu Gate", "Singasandra", "Hosa Road", "Electronic City", 
  "Infosys Foundation Konappana Agrahara", "Huskur Road", "Hebbagodi", "Bommasandra"
];

// Line Colors
export const LINE_COLORS = {
  purple: '#8b5cf6',
  green: '#10b981',
  yellow: '#eab308',
} as const;

// Bangalore Center
export const BANGALORE_CENTER: [number, number] = [77.5946, 12.9716];

// Mapbox Token
export const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN || '';
