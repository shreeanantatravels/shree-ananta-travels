/**
 * Comprehensive Geographic Coordinates Registry & Real-Road Route Generator
 * Supports 250+ top tourist destinations across India & International destinations.
 */

import { PackageRouteData, RouteLocation, RouteSegment } from "./packageRoutes";

export interface GeoPoint {
  lat: number;
  lng: number;
  name: string;
  state?: string;
  country?: string;
  aliases?: string[];
}

export const VERIFIED_DESTINATIONS: Record<string, GeoPoint> = {
  // ━━━ RAJASTHAN ━━━
  jaipur: { lat: 26.9124, lng: 75.7873, name: "Jaipur", state: "Rajasthan", aliases: ["pink city"] },
  jodhpur: { lat: 26.2389, lng: 73.0243, name: "Jodhpur", state: "Rajasthan", aliases: ["blue city", "sun city"] },
  udaipur: { lat: 24.5854, lng: 73.7125, name: "Udaipur", state: "Rajasthan", aliases: ["lake city", "city of lakes"] },
  jaisalmer: { lat: 26.9157, lng: 70.9083, name: "Jaisalmer", state: "Rajasthan", aliases: ["golden city", "sam sand dunes"] },
  bikaner: { lat: 28.0229, lng: 73.3119, name: "Bikaner", state: "Rajasthan" },
  pushkar: { lat: 26.4897, lng: 74.5511, name: "Pushkar", state: "Rajasthan" },
  ajmer: { lat: 26.4499, lng: 74.6399, name: "Ajmer", state: "Rajasthan", aliases: ["ajmer sharif"] },
  samdunes: { lat: 26.8285, lng: 70.5100, name: "Sam Sand Dunes", state: "Rajasthan", aliases: ["sam", "sam dunes", "thar desert"] },
  ranakpur: { lat: 25.1166, lng: 73.4750, name: "Ranakpur", state: "Rajasthan", aliases: ["ranakpur jain temple"] },
  mountabu: { lat: 24.5925, lng: 72.7156, name: "Mount Abu", state: "Rajasthan", aliases: ["mt abu"] },
  ranthambore: { lat: 26.0173, lng: 76.5026, name: "Ranthambore", state: "Rajasthan", aliases: ["sawai madhopur"] },
  chittorgarh: { lat: 24.8887, lng: 74.6269, name: "Chittorgarh", state: "Rajasthan", aliases: ["chittor"] },
  kumbhalgarh: { lat: 25.1479, lng: 73.5875, name: "Kumbhalgarh", state: "Rajasthan" },
  khatushyam: { lat: 27.4334, lng: 75.3087, name: "Khatu Shyam Ji", state: "Rajasthan", aliases: ["khatu", "khatu shyam", "sikar", "khatushyamji"] },
  salasar: { lat: 27.7214, lng: 74.7216, name: "Salasar Balaji", state: "Rajasthan", aliases: ["salasar"] },
  nathdwara: { lat: 24.9317, lng: 73.8197, name: "Nathdwara", state: "Rajasthan", aliases: ["shrinathji"] },
  mandawa: { lat: 28.0553, lng: 75.1428, name: "Mandawa", state: "Rajasthan", aliases: ["shekhawati"] },
  bharatpur: { lat: 27.2152, lng: 77.5030, name: "Bharatpur", state: "Rajasthan" },
  alwar: { lat: 27.5530, lng: 76.6346, name: "Alwar", state: "Rajasthan" },

  // ━━━ TAMIL NADU & SOUTH INDIA ━━━
  madurai: { lat: 9.9252, lng: 78.1198, name: "Madurai", state: "Tamil Nadu", aliases: ["meenakshi temple"] },
  rameshwaram: { lat: 9.2876, lng: 79.3129, name: "Rameshwaram", state: "Tamil Nadu", aliases: ["rameswaram", "ramanathaswamy"] },
  dhanushkodi: { lat: 9.1788, lng: 79.4144, name: "Dhanushkodi", state: "Tamil Nadu" },
  kanyakumari: { lat: 8.0883, lng: 77.5385, name: "Kanyakumari", state: "Tamil Nadu", aliases: ["cape comorin"] },
  padmanabhapuram: { lat: 8.2433, lng: 77.3274, name: "Padmanabhapuram Palace", state: "Tamil Nadu", aliases: ["padmanabhapuram", "padmanabhapuram palace"] },
  chennai: { lat: 13.0827, lng: 80.2707, name: "Chennai", state: "Tamil Nadu", aliases: ["madras"] },
  mahabalipuram: { lat: 12.6269, lng: 80.1927, name: "Mahabalipuram", state: "Tamil Nadu", aliases: ["mamallapuram"] },
  pondicherry: { lat: 11.9416, lng: 79.8083, name: "Puducherry", state: "Puducherry", aliases: ["pondicherry", "pondy", "auroville"] },
  thanjavur: { lat: 10.7870, lng: 79.1378, name: "Thanjavur", state: "Tamil Nadu", aliases: ["tanjore", "brihadeeswarar"] },
  trichy: { lat: 10.7905, lng: 78.7047, name: "Tiruchirappalli", state: "Tamil Nadu", aliases: ["trichy", "srirangam"] },
  chidambaram: { lat: 11.3992, lng: 79.6936, name: "Chidambaram", state: "Tamil Nadu" },
  ooty: { lat: 11.4102, lng: 76.6950, name: "Ooty", state: "Tamil Nadu", aliases: ["udhagamandalam"] },
  kodaikanal: { lat: 10.2381, lng: 77.4892, name: "Kodaikanal", state: "Tamil Nadu", aliases: ["kodai"] },
  coimbatore: { lat: 11.0168, lng: 76.9558, name: "Coimbatore", state: "Tamil Nadu", aliases: ["isha yoga"] },
  tirupati: { lat: 13.6288, lng: 79.4192, name: "Tirupati", state: "Andhra Pradesh", aliases: ["tirumala", "balaji"] },
  vellore: { lat: 12.9165, lng: 79.1325, name: "Vellore", state: "Tamil Nadu", aliases: ["golden temple vellore"] },
  kumbakonam: { lat: 10.9602, lng: 79.3845, name: "Kumbakonam", state: "Tamil Nadu", aliases: ["navagraha"] },

  // ━━━ KERALA ━━━
  kochi: { lat: 9.9312, lng: 76.2673, name: "Kochi", state: "Kerala", aliases: ["cochin", "ernakulam"] },
  munnar: { lat: 10.0889, lng: 77.0595, name: "Munnar", state: "Kerala" },
  thekkady: { lat: 9.6031, lng: 77.1615, name: "Thekkady", state: "Kerala", aliases: ["periyar"] },
  alleppey: { lat: 9.4981, lng: 76.3388, name: "Alleppey", state: "Kerala", aliases: ["alappuzha", "backwaters"] },
  kumarakom: { lat: 9.6175, lng: 76.4301, name: "Kumarakom", state: "Kerala" },
  kovalam: { lat: 8.4004, lng: 76.9787, name: "Kovalam", state: "Kerala" },
  trivandrum: { lat: 8.5241, lng: 76.9366, name: "Thiruvananthapuram", state: "Kerala", aliases: ["trivandrum", "padmanabhaswamy"] },
  thiruvananthapuram: { lat: 8.5241, lng: 76.9366, name: "Thiruvananthapuram", state: "Kerala", aliases: ["trivandrum", "padmanabhaswamy"] },
  wayanad: { lat: 11.6854, lng: 76.1320, name: "Wayanad", state: "Kerala" },
  varkala: { lat: 8.7379, lng: 76.7163, name: "Varkala", state: "Kerala" },
  kozhikode: { lat: 11.2588, lng: 75.7804, name: "Kozhikode", state: "Kerala", aliases: ["calicut"] },
  athirappilly: { lat: 10.2987, lng: 76.5703, name: "Athirappilly", state: "Kerala" },
  poovar: { lat: 8.3188, lng: 77.0684, name: "Poovar Island", state: "Kerala", aliases: ["poovar"] },

  // ━━━ UTTARAKHAND & CHAR DHAM ━━━
  haridwar: { lat: 29.9457, lng: 78.1642, name: "Haridwar", state: "Uttarakhand" },
  rishikesh: { lat: 30.0869, lng: 78.2676, name: "Rishikesh", state: "Uttarakhand" },
  dehradun: { lat: 30.3165, lng: 78.0322, name: "Dehradun", state: "Uttarakhand", aliases: ["sahastradhara"] },
  mussoorie: { lat: 30.4598, lng: 78.0644, name: "Mussoorie", state: "Uttarakhand" },
  nainital: { lat: 29.3919, lng: 79.4542, name: "Nainital", state: "Uttarakhand" },
  corbett: { lat: 29.5300, lng: 78.7747, name: "Jim Corbett", state: "Uttarakhand", aliases: ["jim corbett", "ramnagar"] },
  barkot: { lat: 30.8122, lng: 78.2078, name: "Barkot", state: "Uttarakhand" },
  yamunotri: { lat: 31.0140, lng: 78.4600, name: "Yamunotri", state: "Uttarakhand", aliases: ["janki chatti"] },
  uttarkashi: { lat: 30.7268, lng: 78.4354, name: "Uttarkashi", state: "Uttarakhand" },
  gangotri: { lat: 30.9947, lng: 78.9398, name: "Gangotri", state: "Uttarakhand", aliases: ["harsil"] },
  guptkashi: { lat: 30.5230, lng: 79.0768, name: "Guptkashi", state: "Uttarakhand", aliases: ["phata", "sersi"] },
  kedarnath: { lat: 30.7352, lng: 79.0669, name: "Kedarnath Dham", state: "Uttarakhand", aliases: ["kedarnath"] },
  badrinath: { lat: 30.7433, lng: 79.4938, name: "Badrinath Dham", state: "Uttarakhand", aliases: ["badrinath", "mana"] },
  joshimath: { lat: 30.5566, lng: 79.5668, name: "Joshimath", state: "Uttarakhand" },
  rudraprayag: { lat: 30.2844, lng: 78.9811, name: "Rudraprayag", state: "Uttarakhand" },
  auli: { lat: 30.5300, lng: 79.5600, name: "Auli", state: "Uttarakhand" },
  kausani: { lat: 29.8543, lng: 79.5967, name: "Kausani", state: "Uttarakhand" },
  almora: { lat: 29.5971, lng: 79.6591, name: "Almora", state: "Uttarakhand" },
  kasar_devi: {
    lat: 29.6345,
    lng: 79.6626,
    name: "Kasar Devi",
    state: "Uttarakhand",
    aliases: ["kasar devi", "kasar devi temple", "hippie hills", "crank's ridge"]
  },
  jageshwar: {
    lat: 29.6377,
    lng: 79.8529,
    name: "Jageshwar Dham",
    state: "Uttarakhand",
    aliases: ["jageshwar", "jageshwar dham", "dandeshwar"]
  },
  mukteshwar: {
    lat: 29.4722,
    lng: 79.6479,
    name: "Mukteshwar",
    state: "Uttarakhand",
    aliases: ["mukteshwar", "mukteshwar dham", "chauli ki jali", "bhalu gaad"]
  },
  ranikhet: { lat: 29.6434, lng: 79.4322, name: "Ranikhet", state: "Uttarakhand" },
  kainchi_dham: {
    lat: 29.4239,
    lng: 79.5165,
    name: "Kainchi Dham (Neem Karoli Baba)",
    state: "Uttarakhand",
    aliases: ["kainchi dham", "kainchidham", "neem karoli baba", "neem karoli baba ashram", "kainchi"]
  },
  chopta: { lat: 30.4853, lng: 79.1764, name: "Chopta", state: "Uttarakhand" },
  tungnath: { lat: 30.4891, lng: 79.2173, name: "Tungnath", state: "Uttarakhand", aliases: ["tungnath", "chandrashila"] },
  chandrashila: { lat: 30.4900, lng: 79.2200, name: "Chandrashila", state: "Uttarakhand" },
  ukhimath: { lat: 30.5186, lng: 79.0967, name: "Ukhimath", state: "Uttarakhand", aliases: ["omkareshwar temple"] },
  triyuginarayan: { lat: 30.6405, lng: 78.9866, name: "Triyuginarayan Temple", state: "Uttarakhand", aliases: ["triyuginarayan"] },
  neelkanth: { lat: 30.0789, lng: 78.3344, name: "Neelkanth Mahadev", state: "Uttarakhand", aliases: ["neelkanth", "neelkanth temple"] },
  devprayag: { lat: 30.1459, lng: 78.5986, name: "Devprayag", state: "Uttarakhand" },
  karnaprayag: { lat: 30.2583, lng: 79.2173, name: "Karnaprayag", state: "Uttarakhand", aliases: ["karanprayag"] },
  sonprayag: { lat: 30.6315, lng: 78.9972, name: "Sonprayag", state: "Uttarakhand" },
  gaurikund: { lat: 30.6528, lng: 79.0272, name: "Gaurikund", state: "Uttarakhand" },
  phata: { lat: 30.5750, lng: 79.0350, name: "Phata", state: "Uttarakhand" },
  sersi: { lat: 30.5890, lng: 79.0430, name: "Sersi", state: "Uttarakhand" },
  sitapur: { lat: 30.6120, lng: 78.9950, name: "Sitapur", state: "Uttarakhand" },
  mana: { lat: 30.7644, lng: 79.4975, name: "Mana Village", state: "Uttarakhand", aliases: ["mana"] },

  // ━━━ HIMACHAL, PUNJAB, KASHMIR & LADAKH ━━━
  delhi: { lat: 28.6139, lng: 77.2090, name: "Delhi", state: "Delhi", aliases: ["new delhi", "igi airport", "delhi airport", "delhi drop", "del"] },
  shimla: { lat: 31.1048, lng: 77.1734, name: "Shimla", state: "Himachal Pradesh", aliases: ["the ridge", "mall road shimla"] },
  kufri: { lat: 31.0979, lng: 77.2678, name: "Kufri", state: "Himachal Pradesh", aliases: ["mahasu peak", "kufri fun world", "kufri hill"] },
  manali: { lat: 32.2432, lng: 77.1892, name: "Manali", state: "Himachal Pradesh", aliases: ["old manali"] },
  kullu: { lat: 31.9579, lng: 77.1095, name: "Kullu", state: "Himachal Pradesh", aliases: ["kullu valley", "bhuntar"] },
  solang: { lat: 32.3166, lng: 77.1578, name: "Solang Valley", state: "Himachal Pradesh", aliases: ["solang"] },
  sissu: { lat: 32.4786, lng: 77.1232, name: "Sissu", state: "Himachal Pradesh", aliases: ["atal tunnel", "atal tunnel sissu", "lahaul"] },
  rohtang: { lat: 32.3716, lng: 77.2466, name: "Rohtang Pass", state: "Himachal Pradesh", aliases: ["rohtang"] },
  dharamshala: { lat: 32.2190, lng: 76.3234, name: "Dharamshala", state: "Himachal Pradesh", aliases: ["hpca stadium"] },
  mcleodganj: { lat: 32.2426, lng: 76.3213, name: "McLeod Ganj", state: "Himachal Pradesh", aliases: ["mcleod ganj", "bhagsunag", "dharamkot"] },
  palampur: { lat: 32.1109, lng: 76.5363, name: "Palampur", state: "Himachal Pradesh", aliases: ["palampur tea gardens"] },
  dalhousie: { lat: 32.5387, lng: 75.9710, name: "Dalhousie", state: "Himachal Pradesh" },
  khajjiar: { lat: 32.5511, lng: 76.0617, name: "Khajjiar", state: "Himachal Pradesh", aliases: ["mini switzerland"] },
  amritsar: { lat: 31.6340, lng: 74.8723, name: "Amritsar", state: "Punjab", aliases: ["golden temple amritsar", "wagah border"] },
  chandigarh: { lat: 30.7333, lng: 76.7794, name: "Chandigarh", state: "Chandigarh" },
  katra: { lat: 32.9915, lng: 74.9318, name: "Katra", state: "Jammu & Kashmir", aliases: ["vaishno devi", "jammu"] },
  srinagar: { lat: 34.0837, lng: 74.7973, name: "Srinagar", state: "Jammu & Kashmir", aliases: ["dal lake"] },
  gulmarg: { lat: 34.0484, lng: 74.3805, name: "Gulmarg", state: "Jammu & Kashmir" },
  pahalgam: { lat: 34.0161, lng: 75.3150, name: "Pahalgam", state: "Jammu & Kashmir", aliases: ["betaab valley"] },
  sonamarg: { lat: 34.3050, lng: 75.2954, name: "Sonamarg", state: "Jammu & Kashmir" },
  leh: { lat: 34.1526, lng: 77.5771, name: "Leh", state: "Ladakh", aliases: ["leh ladakh"] },
  nubra: { lat: 34.6863, lng: 77.5673, name: "Nubra Valley", state: "Ladakh", aliases: ["diskit", "hunder"] },
  pangong: { lat: 33.7595, lng: 78.6674, name: "Pangong Tso", state: "Ladakh", aliases: ["pangong lake"] },
  spiti: { lat: 32.2276, lng: 78.0710, name: "Kaza / Spiti Valley", state: "Himachal Pradesh", aliases: ["spiti", "kaza"] },

  // ━━━ UTTAR PRADESH & BIHAR (SPIRITUAL) ━━━
  agra: { lat: 27.1767, lng: 78.0081, name: "Agra", state: "Uttar Pradesh", aliases: ["taj mahal"] },
  mathura: { lat: 27.4924, lng: 77.6737, name: "Mathura", state: "Uttar Pradesh", aliases: ["krishna janmabhoomi"] },
  vrindavan: { lat: 27.5806, lng: 77.7006, name: "Vrindavan", state: "Uttar Pradesh", aliases: ["prem mandir"] },
  lucknow: { lat: 26.8467, lng: 80.9462, name: "Lucknow", state: "Uttar Pradesh" },
  farrukhabad: { lat: 27.3825, lng: 79.5716, name: "Farrukhabad", state: "Uttar Pradesh", aliases: ["fatehgarh"] },
  varanasi: { lat: 25.3176, lng: 82.9739, name: "Varanasi", state: "Uttar Pradesh", aliases: ["kashi", "banaras", "benaras"] },
  ayodhya: { lat: 26.7922, lng: 82.1998, name: "Ayodhya", state: "Uttar Pradesh", aliases: ["ram mandir"] },
  prayagraj: { lat: 25.4358, lng: 81.8463, name: "Prayagraj", state: "Uttar Pradesh", aliases: ["allahabad", "sangam", "triveni sangam"] },
  bodhgaya: { lat: 24.6961, lng: 84.9869, name: "Bodh Gaya", state: "Bihar", aliases: ["gaya", "mahabodhi"] },
  patna: { lat: 25.5941, lng: 85.1376, name: "Patna", state: "Bihar" },

  // ━━━ GOA, MAHARASHTRA & GUJARAT ━━━
  goa: { lat: 15.2993, lng: 74.1240, name: "Goa", state: "Goa", aliases: ["north goa", "south goa", "calangute", "baga", "panjim", "panaji"] },
  mumbai: { lat: 19.0760, lng: 72.8777, name: "Mumbai", state: "Maharashtra", aliases: ["bombay"] },
  pune: { lat: 18.5204, lng: 73.8567, name: "Pune", state: "Maharashtra" },
  shirdi: { lat: 19.7667, lng: 74.4766, name: "Shirdi", state: "Maharashtra", aliases: ["sai baba temple"] },
  mahabaleshwar: { lat: 17.9237, lng: 73.6586, name: "Mahabaleshwar", state: "Maharashtra", aliases: ["panchgani"] },
  lonavala: { lat: 18.7557, lng: 73.4091, name: "Lonavala", state: "Maharashtra", aliases: ["khandala"] },
  nashik: { lat: 19.9975, lng: 73.7898, name: "Nashik", state: "Maharashtra", aliases: ["trimbakeshwar"] },
  ahmedabad: { lat: 23.0225, lng: 72.5714, name: "Ahmedabad", state: "Gujarat", aliases: ["sabarmati"] },
  statueofunity: { lat: 21.8380, lng: 73.7191, name: "Statue of Unity", state: "Gujarat", aliases: ["kevadia", "ekta nagar"] },
  somnath: { lat: 20.8880, lng: 70.4013, name: "Somnath Jyotirlinga", state: "Gujarat", aliases: ["somnath"] },
  dwarka: { lat: 22.2442, lng: 68.9685, name: "Dwarka", state: "Gujarat", aliases: ["dwarkadhish"] },
  gir: { lat: 21.1243, lng: 70.8242, name: "Sasan Gir", state: "Gujarat", aliases: ["gir national park"] },
  rannofkutch: { lat: 23.8344, lng: 69.8327, name: "Rann of Kutch", state: "Gujarat", aliases: ["kutch", "dhordo", "bhuj"] },

  // ━━━ EAST & NORTHEAST ━━━
  puri: { lat: 19.8135, lng: 85.8312, name: "Puri", state: "Odisha", aliases: ["jagannath puri"] },
  bhubaneswar: { lat: 20.2961, lng: 85.8245, name: "Bhubaneswar", state: "Odisha" },
  konark: { lat: 19.8876, lng: 86.0945, name: "Konark Sun Temple", state: "Odisha", aliases: ["konark"] },
  kolkata: { lat: 22.5726, lng: 88.3639, name: "Kolkata", state: "West Bengal", aliases: ["calcutta"] },
  darjeeling: { lat: 27.0410, lng: 88.2663, name: "Darjeeling", state: "West Bengal" },
  gangtok: { lat: 27.3389, lng: 88.6065, name: "Gangtok", state: "Sikkim" },
  guwahati: { lat: 26.1445, lng: 91.7362, name: "Guwahati", state: "Assam", aliases: ["kamakhya", "kamakhya temple", "guwahati airport", "brahmaputra river cruise", "guwahati drop"] },
  tezpur: { lat: 26.6528, lng: 92.7926, name: "Tezpur", state: "Assam" },
  bhalukpong: { lat: 27.0128, lng: 92.6486, name: "Bhalukpong", state: "Assam / Arunachal Border", aliases: ["jia bharali", "tipi orchidarium", "bhalukpong"] },
  dirang: { lat: 27.3610, lng: 92.2407, name: "Dirang", state: "Arunachal Pradesh", aliases: ["dirang valley", "dirang dzong"] },
  sela_pass: { lat: 27.5031, lng: 92.1045, name: "Sela Pass (13,700 Ft)", state: "Arunachal Pradesh", aliases: ["sela pass", "sela lake", "jaswant garh", "nuranang falls", "jung falls"] },
  tawang: { lat: 27.5860, lng: 91.8594, name: "Tawang", state: "Arunachal Pradesh", aliases: ["tawang monastery", "urgeling gompa", "tawang war memorial", "tawang local"] },
  bumla_pass: { lat: 27.7214, lng: 91.8744, name: "Bumla Pass (15,200 Ft)", state: "Arunachal Pradesh", aliases: ["bumla", "bumla pass", "madhuri lake", "sangestar lake", "pt tso", "chukla pass"] },
  bomdila: { lat: 27.2648, lng: 92.4159, name: "Bomdila", state: "Arunachal Pradesh", aliases: ["bomdila monastery", "bomdila view point"] },
  kaziranga: { lat: 26.5775, lng: 93.1711, name: "Kaziranga", state: "Assam", aliases: ["kaziranga national park", "kaziranga jungle safari", "kaziranga safari"] },
  shillong: { lat: 25.5788, lng: 91.8933, name: "Shillong", state: "Meghalaya", aliases: ["laitlum canyon", "elephant falls", "shillong peak", "wards lake", "ward's lake", "police bazar", "umiam lake", "barapani"] },
  cherrapunji: { lat: 25.2702, lng: 91.7323, name: "Cherrapunji (Sohra)", state: "Meghalaya", aliases: ["cherrapunji", "sohra", "nohkalikai falls", "mawsmai caves", "seven sisters falls", "single root bridge", "mawkdok"] },

  // ━━━ KAILASH, NEPAL & TIBET ━━━
  nepalgunj: { lat: 28.0500, lng: 81.6167, name: "Nepalgunj", country: "Nepal" },
  simikot: { lat: 29.9667, lng: 81.8333, name: "Simikot", country: "Nepal" },
  hilsa: { lat: 30.1558, lng: 81.6708, name: "Hilsa", country: "Nepal" },
  purang: { lat: 30.2980, lng: 81.1760, name: "Purang / Taklakot", country: "Tibet", aliases: ["taklakot"] },
  mansarovar: { lat: 30.6720, lng: 81.4720, name: "Lake Mansarovar", country: "Tibet", aliases: ["lake mansarovar", "manasarovar"] },
  darchen: { lat: 30.9760, lng: 81.2870, name: "Darchen Base", country: "Tibet", aliases: ["kailash base"] },
  yamdwar: { lat: 30.9850, lng: 81.2500, name: "Yam Dwar", country: "Tibet", aliases: ["yam dwar", "tarboche"] },
  dirapuk: { lat: 31.0920, lng: 81.2980, name: "Dirapuk Monastery", country: "Tibet", aliases: ["north face"] },
  dolmala: { lat: 31.1160, lng: 81.3550, name: "Dolma La Pass", country: "Tibet", aliases: ["dolma la"] },
  zuthulpuk: { lat: 31.0180, lng: 81.3910, name: "Zuthulpuk Cave", country: "Tibet", aliases: ["zutulpuk"] },
  saga: { lat: 29.3270, lng: 85.2340, name: "Saga", country: "Tibet" },
  shigatse: { lat: 29.2667, lng: 88.8833, name: "Shigatse", country: "Tibet", aliases: ["xigatse"] },
  lhasa: { lat: 29.6500, lng: 91.1000, name: "Lhasa", country: "Tibet", aliases: ["potala palace"] },
  gyantse: { lat: 28.9167, lng: 89.6000, name: "Gyantse", country: "Tibet" },
  kathmandu: { lat: 27.7172, lng: 85.3240, name: "Kathmandu", country: "Nepal", aliases: ["pashupatinath"] },
  pokhara: { lat: 28.2096, lng: 83.9856, name: "Pokhara", country: "Nepal", aliases: ["fewa lake", "phewa lake"] },
  jomsom: { lat: 28.7844, lng: 83.7317, name: "Jomsom (Mustang Gateway)", country: "Nepal", aliases: ["jomsom", "kali gandaki", "marpha", "mustang"] },
  muktinath: { lat: 28.8170, lng: 83.8718, name: "Muktinath Temple Dham", country: "Nepal", aliases: ["muktinath", "muktinath temple", "muktidham", "ranipauwa", "chumig gyatsa"] },

  // ━━━ TOP INTERNATIONAL: DUBAI & UAE ━━━
  dubai: { lat: 25.2048, lng: 55.2708, name: "Dubai City", country: "UAE" },
  dubai_airport: {
    lat: 25.2532,
    lng: 55.3657,
    name: "Dubai International Airport (DXB)",
    country: "UAE",
    aliases: ["dxb", "dubai airport", "dxb airport", "dubai international airport", "dubai intl airport"]
  },
  bur_dubai: {
    lat: 25.2575,
    lng: 55.2972,
    name: "Bur Dubai & Deira Souks",
    country: "UAE",
    aliases: ["bur dubai", "burdubai", "deira", "admiral plaza", "meena bazaar", "gold souk", "spice souk", "dubai creek"]
  },
  dubai_marina: {
    lat: 25.0805,
    lng: 55.1403,
    name: "Dubai Marina",
    country: "UAE",
    aliases: ["marina dhow cruise", "marina", "dubai marina", "jbr", "jumeirah beach residence", "dhow cruise marina", "dhow cruise"]
  },
  burj_khalifa: {
    lat: 25.1972,
    lng: 55.2744,
    name: "Burj Khalifa & Downtown Dubai",
    country: "UAE",
    aliases: ["burj khalifa", "dubai mall", "downtown dubai", "downtown", "burj khalifa 124th floor", "burj khalifa 124th"]
  },
  desert_safari: {
    lat: 24.9608,
    lng: 55.5947,
    name: "Arabian Desert Safari",
    country: "UAE",
    aliases: ["desert safari", "arabian desert", "lahbab", "dune bashing", "desert safari camp", "arabian desert safari camp"]
  },
  burj_al_arab: {
    lat: 25.1412,
    lng: 55.1852,
    name: "Burj Al Arab & Jumeirah",
    country: "UAE",
    aliases: ["burj al arab", "jumeirah", "jumeirah beach", "atlantis", "palm jumeirah"]
  },
  museum_of_the_future: {
    lat: 25.2192,
    lng: 55.2819,
    name: "Museum of the Future",
    country: "UAE",
    aliases: ["museum of the future", "motf"]
  },
  abudhabi: { lat: 24.4539, lng: 54.3773, name: "Abu Dhabi", country: "UAE", aliases: ["sheikh zayed", "baps temple"] },
  // ━━━ TOP INTERNATIONAL: SINGAPORE ━━━
  singapore: { lat: 1.3521, lng: 103.8198, name: "Singapore City", country: "Singapore" },
  singapore_airport: {
    lat: 1.3644,
    lng: 103.9915,
    name: "Singapore Changi Airport (SIN)",
    country: "Singapore",
    aliases: ["changi airport", "changi", "sin airport", "singapore airport", "jewel changi"]
  },
  singapore_cruise_centre: {
    lat: 1.2707,
    lng: 103.8617,
    name: "Marina Bay Cruise Centre",
    country: "Singapore",
    aliases: ["cruise terminal", "marina bay cruise centre", "singapore cruise centre", "cruise centre"]
  },
  hotel_boss_singapore: {
    lat: 1.3051,
    lng: 103.8596,
    name: "Hotel Boss & Bugis District",
    country: "Singapore",
    aliases: ["hotel boss", "bugis", "jalan sultan", "kampong glam", "singapore hotel", "central singapore"]
  },
  gardens_by_the_bay: {
    lat: 1.2816,
    lng: 103.8636,
    name: "Gardens by the Bay",
    country: "Singapore",
    aliases: ["gardens by the bay", "garden by the bay", "flower dome", "cloud forest", "supertree grove", "supertree", "marina bay"]
  },
  sentosa_island: {
    lat: 1.2540,
    lng: 103.8238,
    name: "Sentosa Island & Cable Car",
    country: "Singapore",
    aliases: ["sentosa island", "sentosa", "madame tussauds", "cable car", "wings of time", "images of singapore"]
  },
  universal_studios_singapore: {
    lat: 1.2568,
    lng: 103.8230,
    name: "Universal Studios Singapore",
    country: "Singapore",
    aliases: ["universal studios", "universal studios singapore", "uss", "resorts world sentosa", "universal studio"]
  },
  bangkok: { lat: 13.7563, lng: 100.5018, name: "Bangkok", country: "Thailand" },
  phuket: { lat: 7.8804, lng: 98.3923, name: "Phuket", country: "Thailand", aliases: ["patong"] },
  pattaya: { lat: 12.9276, lng: 100.8771, name: "Pattaya", country: "Thailand" },
  krabi: { lat: 8.0863, lng: 98.9063, name: "Krabi", country: "Thailand", aliases: ["ao nang"] },
  // ━━━ TOP INTERNATIONAL: BALI & INDONESIA ━━━
  bali: { lat: -8.4095, lng: 115.1889, name: "Bali Island", country: "Indonesia" },
  bali_airport: {
    lat: -8.7482,
    lng: 115.1672,
    name: "Ngurah Rai Airport Denpasar (DPS)",
    country: "Indonesia",
    aliases: ["denpasar airport", "dps airport", "ngurah rai", "denpasar", "bali airport", "dps"]
  },
  kuta_legian: {
    lat: -8.7053,
    lng: 115.1772,
    name: "Kuta & Legian Beach",
    country: "Indonesia",
    aliases: ["kuta", "legian", "bliss surfer hotel", "seminyak", "kuta hotel"]
  },
  nusa_penida: {
    lat: -8.7258,
    lng: 115.4744,
    name: "Nusa Penida Island",
    country: "Indonesia",
    aliases: ["nusa penida", "kelingking", "crystal bay", "broken beach", "angel billabong", "west nusa penida"]
  },
  tanjung_benoa_uluwatu: {
    lat: -8.8291,
    lng: 115.0849,
    name: "Tanjung Benoa & Uluwatu Temple",
    country: "Indonesia",
    aliases: ["tanjung benoa", "uluwatu", "uluwatu temple", "bintang water sports", "water sports"]
  },
  bedugul_ulun_danu: {
    lat: -8.2752,
    lng: 115.1654,
    name: "Ulun Danu Lake Temple & Bedugul",
    country: "Indonesia",
    aliases: ["ulun danu", "ulun danu beratan", "bedugul", "handara gate", "lake beratan", "tanah lot"]
  },
  kintamani_volcano: {
    lat: -8.2427,
    lng: 115.3533,
    name: "Kintamani Mount Batur Volcano",
    country: "Indonesia",
    aliases: ["kintamani", "mount batur", "kintamani volcano", "batur volcano"]
  },
  ubud_villa: {
    lat: -8.5069,
    lng: 115.2625,
    name: "Ubud Rainforest & Private Pool Villa",
    country: "Indonesia",
    aliases: ["ubud", "bumi linggah", "bali swing", "ubud art market", "tegalalang", "celuk", "ubud hotel"]
  },
  kualalumpur: { lat: 3.1390, lng: 101.6869, name: "Kuala Lumpur", country: "Malaysia", aliases: ["kl", "petronas"] },
  male: { lat: 4.1755, lng: 73.5093, name: "Malé / Resort Island", country: "Maldives", aliases: ["maldives"] },
  baku: { lat: 40.4093, lng: 49.8671, name: "Baku", country: "Azerbaijan" },
  tashkent: { lat: 41.2995, lng: 69.2401, name: "Tashkent", country: "Uzbekistan", aliases: ["samarkand"] },
  almaty: { lat: 43.2220, lng: 76.8512, name: "Almaty", country: "Kazakhstan" },
  colombo: { lat: 6.9271, lng: 79.8612, name: "Colombo", country: "Sri Lanka" },
  kandy: { lat: 7.2906, lng: 80.6337, name: "Kandy", country: "Sri Lanka", aliases: ["temple of the tooth"] },
  bentota: { lat: 6.4259, lng: 79.9958, name: "Bentota", country: "Sri Lanka" },
  // ━━━ BHUTAN & HIMALAYAN GATEWAYS ━━━
  bagdogra: {
    lat: 26.6812,
    lng: 88.3286,
    name: "Bagdogra Airport (IXB)",
    state: "West Bengal",
    country: "India",
    aliases: ["bagdogra", "ixb", "bagdogra airport", "siliguri"]
  },
  phuentsholing: {
    lat: 26.8622,
    lng: 89.3837,
    name: "Phuentsholing (Bhutan Gateway)",
    country: "Bhutan",
    aliases: ["phuentsholing", "phuntsholing", "bhutan gate", "jaigaon", "border town"]
  },
  thimphu: {
    lat: 27.4728,
    lng: 89.6393,
    name: "Thimphu (Capital of Bhutan)",
    country: "Bhutan",
    aliases: ["thimphu", "buddha point", "tashichho dzong", "clock tower", "memorial chorten", "takin preserve", "craft bazaar"]
  },
  paro: {
    lat: 27.4287,
    lng: 89.4164,
    name: "Paro Valley",
    country: "Bhutan",
    aliases: ["paro", "paro valley", "paro dzong", "rinpung dzong"]
  },
  tigers_nest: {
    lat: 27.4919,
    lng: 89.3634,
    name: "Tiger's Nest Monastery (Paro Taktsang)",
    country: "Bhutan",
    aliases: ["tiger nest", "tigers nest", "tiger s nest", "taktsang", "paro taktsang", "tiger s nest monastery", "tigers nest monastery"]
  },
  dochula_pass: {
    lat: 27.4925,
    lng: 89.7523,
    name: "Dochula Pass (108 Chortens)",
    country: "Bhutan",
    aliases: ["dochula", "dochula pass", "108 chortens", "dochu la"]
  },
  punakha: {
    lat: 27.5816,
    lng: 89.8631,
    name: "Punakha Valley & Dzong",
    country: "Bhutan",
    aliases: ["punakha", "punakha dzong", "chimi lhakhang", "punakha suspension bridge"]
  },
  hanoi: { lat: 21.0285, lng: 105.8542, name: "Hanoi", country: "Vietnam" },
  danang: { lat: 16.0544, lng: 108.2022, name: "Da Nang", country: "Vietnam", aliases: ["hoi an"] },
};

/**
 * Normalizes text and matches against verified tourist destinations.
 */
export function lookupCityCoordinates(rawText: string): GeoPoint | null {
  if (!rawText || typeof rawText !== "string") return null;

  const cleaned = rawText
    .toLowerCase()
    .replace(/[^\w\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!cleaned) return null;

  // 1. Direct key match (e.g., "madurai", "jaipur", "khatushyam")
  const directKey = cleaned.replace(/\s+/g, "");
  if (VERIFIED_DESTINATIONS[directKey]) {
    return VERIFIED_DESTINATIONS[directKey];
  }

  // 2. Exact name match first
  for (const [, point] of Object.entries(VERIFIED_DESTINATIONS)) {
    if (cleaned === point.name.toLowerCase()) {
      return point;
    }
  }

  // 3. Whole-word / phrase match against keys, names, and aliases sorted by length descending
  // This guarantees specific sub-destinations (e.g. "Dubai Marina", "Bur Dubai") match before broad parent names (e.g. "Dubai")
  interface MatchCandidate {
    phrase: string;
    point: GeoPoint;
  }
  const matchCandidates: MatchCandidate[] = [];
  for (const [key, point] of Object.entries(VERIFIED_DESTINATIONS)) {
    matchCandidates.push({ phrase: point.name.toLowerCase(), point });
    if (point.aliases) {
      for (const alias of point.aliases) {
        if (alias.trim()) {
          matchCandidates.push({ phrase: alias.toLowerCase().trim(), point });
        }
      }
    }
    matchCandidates.push({ phrase: key.toLowerCase(), point });
  }

  matchCandidates.sort((a, b) => b.phrase.length - a.phrase.length);

  for (const candidate of matchCandidates) {
    const escaped = candidate.phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`\\b${escaped}\\b`, "i");
    if (regex.test(cleaned)) {
      return candidate.point;
    }
  }

  return null;
}

/**
 * Multi-format arrow & transition regex for travel routes
 * Handles: ➔, →, ➤, ➜, ->, -->, and "to"
 */
export const MULTI_ARROW_REGEX = /[➔→➤➜\u2794\u2192\u27A4]|--?>|->|\s+to\s+/gi;

/**
 * Resolves coordinates for a day:
 * 1. Checks local verified registry (0 ms instant response)
 * 2. If not found locally, queries live /api/geocode (OpenStreetMap Global Database)
 * Never misses ANY city, town, or tourist spot in the world!
 */
export async function resolveCityForDay(
  day: {
    city?: string;
    title?: string;
    route?: string;
  },
  prevStop?: { geo: GeoPoint } | null
): Promise<GeoPoint | null> {
  const explicitCity = (day.city || "").trim();

  // 1. If explicit city provided, resolve that first
  if (explicitCity) {
    // 1a. If explicitCity contains arrows or "to" (e.g. "Shimla to Delhi", "Kullu to Delhi")
    const arrowParts = explicitCity.split(MULTI_ARROW_REGEX).map((s) => s.trim()).filter(Boolean);
    if (arrowParts.length > 1) {
      const destPart = arrowParts[arrowParts.length - 1];
      const destMatch = lookupCityCoordinates(destPart);
      if (destMatch) return destMatch;
    }

    // 1b. If explicitCity contains & or / or , or 'and' (e.g. "Kufri & Shimla", "Solang & Sissu", "Chopta / Ukhimath")
    const slashParts = explicitCity.split(/[&/+,]|(?:\s+and\s+)/i).map((s) => s.trim()).filter(Boolean);
    if (slashParts.length > 1) {
      if (prevStop) {
        for (const p of slashParts) {
          const g = lookupCityCoordinates(p);
          if (g && g.name.toLowerCase() !== prevStop.geo.name.toLowerCase()) {
            return g;
          }
        }
      }
      for (const p of slashParts) {
        const g = lookupCityCoordinates(p);
        if (g) return g;
      }
    }

    // 1c. Direct local match
    const local = lookupCityCoordinates(explicitCity);
    if (local) {
      // If direct match is same as prevStop, check if title/route mentions an excursion (e.g. Kufri, Jakhu)
      if (prevStop && local.name.toLowerCase() === prevStop.geo.name.toLowerCase()) {
        const titleRoute = `${day.title || ""} ${day.route || ""}`;
        const excursionParts = titleRoute.split(MULTI_ARROW_REGEX).map((s) => s.trim()).filter(Boolean);
        for (const ep of excursionParts) {
          const eg = lookupCityCoordinates(ep);
          if (eg && eg.name.toLowerCase() !== prevStop.geo.name.toLowerCase()) {
            return eg;
          }
        }
      }
      return local;
    }

    if (typeof window !== "undefined") {
      try {
        const res = await fetch(`/api/geocode?q=${encodeURIComponent(explicitCity)}`);
        if (res.ok) {
          const json = await res.json();
          if (json.success && json.data) {
            return {
              lat: json.data.lat,
              lng: json.data.lng,
              name: json.data.name,
              state: json.data.state,
              country: json.data.country,
            };
          }
        }
      } catch {
        // graceful fallback
      }
    }
    return null;
  }

  // 2. Intelligently inspect route and title
  // When a day has "A → B" or "A to B", the destination of the day is B!
  const textCandidates = [day.route, day.title].filter(Boolean) as string[];
  for (const text of textCandidates) {
    const arrowParts = text.split(MULTI_ARROW_REGEX).map((s) => s.trim()).filter(Boolean);
    if (arrowParts.length > 1) {
      const destPart = arrowParts[arrowParts.length - 1];
      const destMatch = lookupCityCoordinates(destPart);
      if (destMatch) return destMatch;
    }

    // Direct whole-text scan
    const local = lookupCityCoordinates(text);
    if (local) return local;
  }

  return null;
}

/**
 * In-memory cache for OSRM fetched road geometries to minimize repeat requests.
 */
const roadPathCache: Record<string, [number, number][]> = {};

/**
 * Fetches real road waypoints between two coordinates via free OSRM Routing API.
 * Falls back to curved intermediate waypoints if network fails or times out.
 */
export async function fetchRoadGeometry(
  from: [number, number],
  to: [number, number]
): Promise<[number, number][]> {
  const cacheKey = `${from[0].toFixed(4)},${from[1].toFixed(4)}->${to[0].toFixed(4)},${to[1].toFixed(4)}`;
  if (roadPathCache[cacheKey]) {
    return roadPathCache[cacheKey];
  }

  try {
    // Free OSRM driving router: coords format is lng,lat;lng,lat
    const url = `https://router.project-osrm.org/route/v1/driving/${from[1]},${from[0]};${to[1]},${to[0]}?overview=full&geometries=geojson`;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2500);

    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      if (data.routes && data.routes[0]?.geometry?.coordinates) {
        // OSRM returns [lng, lat], convert to [lat, lng] for Leaflet
        const rawCoords: [number, number][] = data.routes[0].geometry.coordinates.map(
          ([lng, lat]: [number, number]) => [lat, lng]
        );

        // Simplify if too many points (> 150)
        let sampled = rawCoords;
        if (rawCoords.length > 150) {
          const step = Math.ceil(rawCoords.length / 100);
          sampled = rawCoords.filter((_, idx) => idx === 0 || idx === rawCoords.length - 1 || idx % step === 0);
        }

        roadPathCache[cacheKey] = sampled;
        return sampled;
      }
    }
  } catch {
    // Graceful fallback to natural curved line
  }

  // Fallback: smooth arc between from and to (3 intermediate points with slight geographic curve)
  const midLat = (from[0] + to[0]) / 2;
  const midLng = (from[1] + to[1]) / 2;
  const deltaLat = to[0] - from[0];
  const deltaLng = to[1] - from[1];
  // Orthogonal offset for subtle road curvature
  const curveOffsetLat = -deltaLng * 0.08;
  const curveOffsetLng = deltaLat * 0.08;

  const fallbackPath: [number, number][] = [
    from,
    [from[0] * 0.75 + to[0] * 0.25 + curveOffsetLat * 0.5, from[1] * 0.75 + to[1] * 0.25 + curveOffsetLng * 0.5],
    [midLat + curveOffsetLat, midLng + curveOffsetLng],
    [from[0] * 0.25 + to[0] * 0.75 + curveOffsetLat * 0.5, from[1] * 0.25 + to[1] * 0.75 + curveOffsetLng * 0.5],
    to,
  ];

  roadPathCache[cacheKey] = fallbackPath;
  return fallbackPath;
}

/**
 * Calculates straight line approximate distance in km (Haversine formula).
 */
export function calculateDistanceKm(from: [number, number], to: [number, number]): number {
  const R = 6371; // Earth radius in km
  const dLat = ((to[0] - from[0]) * Math.PI) / 180;
  const dLon = ((to[1] - from[1]) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((from[0] * Math.PI) / 180) *
      Math.cos((to[0] * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

/**
 * Dynamically synthesizes a complete PackageRouteData from itinerary days.
 * Works for ANY package added via Admin Dashboard!
 */
export async function buildDynamicRouteFromItinerary(
  packageSlug: string,
  packageTitle: string,
  itinerary: any[]
): Promise<PackageRouteData | null> {
  if (!Array.isArray(itinerary) || itinerary.length === 0) return null;

  interface DayStop {
    dayNumber: number;
    geo: GeoPoint;
    dayData: any;
  }

  const detectedStops: DayStop[] = [];

  for (let idx = 0; idx < itinerary.length; idx++) {
    const day = itinerary[idx];
    const dayNum = day.dayNumber ?? day.day ?? idx + 1;
    const prevStop = detectedStops[detectedStops.length - 1];

    const geo = await resolveCityForDay(day, prevStop);

    if (geo) {
      detectedStops.push({ dayNumber: dayNum, geo, dayData: day });
    } else if (detectedStops.length > 0) {
      // Repeat previous stop if this day was just local sightseeing in the same place
      const prev = detectedStops[detectedStops.length - 1];
      detectedStops.push({ dayNumber: dayNum, geo: prev.geo, dayData: day });
    }
  }

  if (detectedStops.length === 0) return null;

  // 1. Day 1 Origin Check (Departure Point)
  // Check if Day 1 or Package Title has an explicit origin city distinct from Day 1 stop
  // e.g. "Delhi to Shimla via Murthal & Pinjore" or "Delhi ➔ Murthal ➔ Shimla"
  const firstDay = itinerary[0];
  if (firstDay && detectedStops.length > 0) {
    const firstText = `${firstDay.route || ""} ${firstDay.title || ""} ${packageTitle || ""}`;
    const arrowParts = firstText.split(MULTI_ARROW_REGEX).map((s) => s.trim()).filter(Boolean);
    let originCandidate = "";
    if (arrowParts.length > 1) {
      originCandidate = arrowParts[0];
    }

    if (originCandidate) {
      const originGeo = lookupCityCoordinates(originCandidate);
      if (
        originGeo &&
        originGeo.name.toLowerCase() !== detectedStops[0].geo.name.toLowerCase()
      ) {
        // Prepend starting city as Day 1 Departure Point
        detectedStops.unshift({
          dayNumber: 1,
          geo: originGeo,
          dayData: {
            ...firstDay,
            title: `Departure from ${originGeo.name}`,
          },
        });
      }
    }
  }

  // 2. Last Day Return Check (Tour Concludes / Return Drive)
  // Check if the last day returns to the origin or an airport / hub city distinct from the current stop
  // e.g. "Shimla to Delhi" or "Return Drive to Delhi" or "Drop at Delhi Airport"
  const lastDay = itinerary[itinerary.length - 1];
  if (lastDay && detectedStops.length > 1) {
    const lastText = `${lastDay.route || ""} ${lastDay.title || ""} ${lastDay.city || ""}`;
    const arrowParts = lastText.split(MULTI_ARROW_REGEX).map((s) => s.trim()).filter(Boolean);
    if (arrowParts.length > 1) {
      const returnCandidate = arrowParts[arrowParts.length - 1];
      const returnGeo = lookupCityCoordinates(returnCandidate);
      const lastDetected = detectedStops[detectedStops.length - 1];
      if (
        returnGeo &&
        returnGeo.name.toLowerCase() !== lastDetected.geo.name.toLowerCase()
      ) {
        detectedStops.push({
          dayNumber: lastDay.dayNumber ?? itinerary.length,
          geo: returnGeo,
          dayData: {
            ...lastDay,
            title: `Return to ${returnGeo.name} (Tour Concludes)`,
          },
        });
      }
    }
  }

  // Group CONSECUTIVE days in the same city (preserves loop / round-trip returns!)
  interface GroupedStop {
    geo: GeoPoint;
    dayNumbers: number[];
    days: any[];
  }
  const groupedStops: GroupedStop[] = [];

  for (const item of detectedStops) {
    const lastGroup = groupedStops[groupedStops.length - 1];
    const isSameAsLast =
      lastGroup &&
      lastGroup.geo.name.toLowerCase() === item.geo.name.toLowerCase();

    if (isSameAsLast) {
      if (!lastGroup.dayNumbers.includes(item.dayNumber)) {
        lastGroup.dayNumbers.push(item.dayNumber);
        lastGroup.days.push(item.dayData);
      }
    } else {
      groupedStops.push({
        geo: item.geo,
        dayNumbers: [item.dayNumber],
        days: [item.dayData],
      });
    }
  }

  const locations: RouteLocation[] = [];
  groupedStops.forEach((data, stopIndex) => {
    const firstDayItem = data.days[0];
    const dayLabels = data.dayNumbers.map((d) => `Day ${d}`).join(", ");
    const isStart = stopIndex === 0;
    const isEnd = stopIndex === groupedStops.length - 1 && groupedStops.length > 1;
    const isReturn = isEnd && groupedStops[0]?.geo.name.toLowerCase() === data.geo.name.toLowerCase();
    const type = isStart ? "start" : isEnd ? "end" : "stop";

    // If it's a return stop in the same city as the start, apply a tiny geographic visual offset so both markers are visible
    const finalCoords: [number, number] = isReturn
      ? [data.geo.lat - 0.008, data.geo.lng + 0.008]
      : [data.geo.lat, data.geo.lng];

    const displayName = isReturn
      ? `${data.geo.name} (Departure)`
      : isStart && groupedStops.length > 1
      ? `${data.geo.name} (Start)`
      : data.geo.name;

    locations.push({
      id: `loc-${stopIndex}-${data.geo.name.toLowerCase().replace(/[^a-z0-9]/g, "-")}`,
      name: displayName,
      hindiName: data.geo.state ? `${data.geo.state}` : data.geo.country,
      coordinates: finalCoords,
      dayNumbers: data.dayNumbers,
      description: `${dayLabels}: ${firstDayItem?.title || data.geo.name}. ${
        firstDayItem?.stay ? `Accommodation: ${firstDayItem.stay}` : ""
      }`,
      type: type,
      badge: dayLabels,
    });
  });

  // Build segments connecting sequential stops
  const segments: RouteSegment[] = [];
  let totalKm = 0;

  for (let i = 0; i < locations.length - 1; i++) {
    const fromLoc = locations[i];
    const toLoc = locations[i + 1];
    const dist = calculateDistanceKm(fromLoc.coordinates, toLoc.coordinates);
    totalKm += dist;

    // Fetch real road highway path or smooth fallback
    const path = await fetchRoadGeometry(fromLoc.coordinates, toLoc.coordinates);

    segments.push({
      id: `seg-${fromLoc.id}-${toLoc.id}`,
      title: `${fromLoc.name} to ${toLoc.name}`,
      fromId: fromLoc.id,
      toId: toLoc.id,
      dayNumbers: toLoc.dayNumbers,
      mode: "road",
      distance: `${dist} km / ~${Math.round((dist / 50) * 10) / 10} hrs drive`,
      path: path,
    });
  }

  return {
    packageSlug,
    slugAliases: [packageSlug],
    title: packageTitle,
    totalDistance:
      totalKm > 0
        ? `Approx. ${totalKm} km Route`
        : `${locations[0]?.name || ""} Destination Tour`,
    locations,
    segments,
  };
}
