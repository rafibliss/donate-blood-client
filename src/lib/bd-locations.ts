export interface BdDistrict {
  id: string;
  name: string;
  upazilas: string[];
}

/**
 * Structured Bangladesh districts & upazilas based on `nuhil/bangladesh-geocode`.
 * Replace or extend this list with the full dataset JSON if needed.
 */
export const BD_LOCATIONS: BdDistrict[] = [
  {
    id: "dhaka",
    name: "Dhaka",
    upazilas: ["Dhamrai", "Dohar", "Keraniganj", "Nawabganj", "Savar"],
  },
  {
    id: "gazipur",
    name: "Gazipur",
    upazilas: ["Gazipur Sadar", "Kaliakair", "Kaliganj", "Kapasia", "Sreepur"],
  },
  {
    id: "narayanganj",
    name: "Narayanganj",
    upazilas: ["Araihazar", "Bandar", "Narayanganj Sadar", "Rupganj", "Sonargaon"],
  },
  {
    id: "chattogram",
    name: "Chattogram",
    upazilas: [
      "Anwara",
      "Banshkhali",
      "Boalkhali",
      "Chandanaish",
      "Fatikchhari",
      "Hathazari",
      "Lohagara",
      "Mirsharai",
      "Patiya",
      "Rangunia",
      "Raozan",
      "Sandwip",
      "Satkania",
      "Sitakunda",
    ],
  },
  {
    id: "coxs-bazar",
    name: "Cox's Bazar",
    upazilas: [
      "Chakaria",
      "Cox's Bazar Sadar",
      "Kutubdia",
      "Maheshkhali",
      "Pekua",
      "Ramu",
      "Teknaf",
      "Ukhiya",
    ],
  },
  {
    id: "sylhet",
    name: "Sylhet",
    upazilas: [
      "Balaganj",
      "Beanibazar",
      "Bishwanath",
      "Companiganj",
      "Dakshin Surma",
      "Fenchuganj",
      "Golapganj",
      "Gowainghat",
      "Jaintiapur",
      "Kanaighat",
      "Osmani Nagar",
      "Sylhet Sadar",
      "Zakiganj",
    ],
  },
  {
    id: "rajshahi",
    name: "Rajshahi",
    upazilas: [
      "Bagha",
      "Bagmara",
      "Charghat",
      "Durgapur",
      "Godagari",
      "Mohanpur",
      "Paba",
      "Puthia",
      "Tanore",
    ],
  },
  {
    id: "khulna",
    name: "Khulna",
    upazilas: [
      "Batiaghata",
      "Dacope",
      "Dighalia",
      "Dumuria",
      "Koyra",
      "Paikgachha",
      "Phultala",
      "Rupsa",
      "Terokhada",
    ],
  },
  {
    id: "barishal",
    name: "Barishal",
    upazilas: [
      "Agailjhara",
      "Babuganj",
      "Bakerganj",
      "Banaripara",
      "Barishal Sadar",
      "Gaurnadi",
      "Hizla",
      "Mehendiganj",
      "Muladi",
      "Wazirpur",
    ],
  },
  {
    id: "rangpur",
    name: "Rangpur",
    upazilas: [
      "Badarganj",
      "Gangachara",
      "Kaunia",
      "Mithapukur",
      "Pirgachha",
      "Pirganj",
      "Rangpur Sadar",
      "Taraganj",
    ],
  },
  {
    id: "mymensingh",
    name: "Mymensingh",
    upazilas: [
      "Bhaluka",
      "Dhobaura",
      "Fulbaria",
      "Gaffargaon",
      "Gauripur",
      "Haluaghat",
      "Ishwarganj",
      "Mymensingh Sadar",
      "Muktagachha",
      "Nandail",
      "Phulpur",
      "Trishal",
    ],
  },
  {
    id: "cumilla",
    name: "Cumilla",
    upazilas: [
      "Barura",
      "Brahmanpara",
      "Burichang",
      "Chandina",
      "Chauddagram",
      "Cumilla Adarsha Sadar",
      "Daudkandi",
      "Debidwar",
      "Homna",
      "Laksam",
      "Muradnagar",
      "Nangalkot",
    ],
  },
];

export function getDistrictNames(): string[] {
  return BD_LOCATIONS.map((d) => d.name);
}

export function getUpazilasByDistrict(districtName: string): string[] {
  const match = BD_LOCATIONS.find(
    (d) => d.name.toLowerCase() === districtName.trim().toLowerCase()
  );
  return match ? match.upazilas : [];
}
