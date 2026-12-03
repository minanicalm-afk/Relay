import type { DeviceCategory } from "./pricing";

/**
 * Brands and model lines commonly bought, refurbished, and resold in Kenya.
 * Sources checked December 2026: Joo Computers, Yes Gadgets, Lansotech,
 * Zekond, Mzuri, KevTech, sanaLIST, Roitech, MacTech, Mega Store Kenya,
 * and Camera Stuff Kenya.
 *
 * Model lists are the lines people actually name (EliteBook 840, iPhone 13,
 * EcoTank L3250), not every storage or colour variant.
 */
export type CatalogBrand = {
  name: string;
  models: string[];
};

export const OTHER_DEVICE = "Other";

export const DEVICE_CATALOG: Record<DeviceCategory, CatalogBrand[]> = {
  laptop: [
    { name: "HP", models: ["EliteBook 840", "EliteBook 850", "ProBook 440", "ProBook 450", "ProBook 650", "Pavilion 15", "Envy", "Spectre", "Victus", "Omen", "250 G series", "Chromebook"] },
    { name: "Dell", models: ["Latitude 3000", "Latitude 5400", "Latitude 5490", "Latitude 7000", "Latitude 7400", "Precision", "XPS 13", "XPS 15", "Inspiron 15", "Vostro", "G15"] },
    { name: "Lenovo", models: ["ThinkPad T14", "ThinkPad T480", "ThinkPad T470", "ThinkPad X1 Carbon", "ThinkPad X260", "ThinkPad E14", "ThinkPad E15", "IdeaPad 3", "IdeaPad 5", "Yoga", "Legion 5"] },
    { name: "Apple", models: ["MacBook Air", "MacBook Air M1", "MacBook Air M2", "MacBook Air M3", "MacBook Pro", "MacBook Pro 2017", "MacBook Pro M1", "MacBook Pro M2", "MacBook Pro M3"] },
    { name: "Asus", models: ["VivoBook", "ZenBook", "TUF", "ROG"] },
    { name: "Acer", models: ["Aspire", "Swift", "Nitro", "TravelMate"] },
    { name: "Microsoft", models: ["Surface Laptop", "Surface Pro"] },
    { name: "MSI", models: ["Modern", "Prestige", "Katana", "Stealth"] },
    { name: "Samsung", models: ["Galaxy Book"] },
    { name: "Toshiba", models: ["Satellite", "Tecra", "Dynabook"] },
  ],
  desktop: [
    { name: "Dell", models: ["OptiPlex 3060", "OptiPlex 3070", "OptiPlex 3080", "OptiPlex 7040", "OptiPlex 7050", "Precision Tower", "Vostro Desktop"] },
    { name: "HP", models: ["ProDesk", "EliteDesk", "Pavilion Desktop", "All-in-One"] },
    { name: "Lenovo", models: ["ThinkCentre", "IdeaCentre"] },
    { name: "Apple", models: ["iMac", "Mac mini", "Mac Studio"] },
    { name: "Acer", models: ["Aspire Desktop", "Veriton"] },
    { name: "Asus", models: ["ExpertCenter", "ROG Desktop"] },
  ],
  smartphone: [
    { name: "Apple", models: ["iPhone 11", "iPhone 12", "iPhone 13", "iPhone 14", "iPhone 14 Pro", "iPhone 15", "iPhone 15 Pro", "iPhone 16", "iPhone XR", "iPhone X", "iPhone SE"] },
    { name: "Samsung", models: ["Galaxy A14", "Galaxy A15", "Galaxy A34", "Galaxy A52", "Galaxy A53", "Galaxy A54", "Galaxy S20", "Galaxy S21", "Galaxy S22", "Galaxy S23", "Galaxy S24", "Galaxy Note 10", "Galaxy Note 20"] },
    { name: "Tecno", models: ["Spark", "Spark 7", "Camon", "Camon 20", "Phantom", "Pop"] },
    { name: "Infinix", models: ["Hot", "Note", "Note 30", "Note 40 Pro", "Smart", "Zero"] },
    { name: "Xiaomi", models: ["Redmi", "Redmi Note 12", "Redmi Note", "Poco"] },
    { name: "Huawei", models: ["Nova", "P series", "Y series"] },
    { name: "Oppo", models: ["Reno", "Reno 6", "A series"] },
    { name: "Google", models: ["Pixel 7", "Pixel 8", "Pixel 9"] },
    { name: "Nokia", models: ["C series", "G series"] },
    { name: "Itel", models: ["A series", "S series", "P series"] },
    { name: "Motorola", models: ["Moto G", "Moto E", "Edge"] },
    { name: "OnePlus", models: ["Nord", "Number series"] },
    { name: "Sony", models: ["Xperia"] },
  ],
  tablet: [
    { name: "Apple", models: ["iPad", "iPad Air", "iPad Pro", "iPad mini"] },
    { name: "Samsung", models: ["Galaxy Tab A", "Galaxy Tab S", "Galaxy Tab S9"] },
    { name: "Lenovo", models: ["Tab M series", "Tab P series", "Yoga Tab"] },
    { name: "Huawei", models: ["MatePad", "MediaPad"] },
    { name: "Tecno", models: ["MegaPad"] },
    { name: "Amazon", models: ["Fire"] },
  ],
  monitor: [
    { name: "Dell", models: ["19-inch", "22-inch", "24-inch", "27-inch"] },
    { name: "HP", models: ["22-inch", "24-inch", "27-inch", "HP 24f"] },
    { name: "Samsung", models: ["22-inch", "24-inch", "27-inch", "Odyssey"] },
    { name: "LG", models: ["22-inch", "24-inch", "27-inch", "UltraWide"] },
    { name: "Lenovo", models: ["24-inch", "27-inch", "ThinkVision"] },
    { name: "Acer", models: ["22-inch", "24-inch", "27-inch"] },
    { name: "Asus", models: ["24-inch", "27-inch", "ProArt", "TUF"] },
    { name: "BenQ", models: ["24-inch", "27-inch"] },
  ],
  printer: [
    { name: "HP", models: ["LaserJet", "LaserJet Pro MFP", "DeskJet", "OfficeJet", "Smart Tank"] },
    { name: "Epson", models: ["EcoTank L3110", "EcoTank L3150", "EcoTank L3250", "EcoTank L850", "LX-350"] },
    { name: "Canon", models: ["Pixma", "Pixma G2411", "imageCLASS", "G series"] },
    { name: "Brother", models: ["HL", "DCP", "MFC"] },
    { name: "Kyocera", models: ["ECOSYS"] },
  ],
  camera: [
    { name: "Canon", models: ["EOS 5D", "EOS 6D", "EOS 7D", "EOS Rebel", "EOS R", "EOS RP", "EOS R6"] },
    { name: "Nikon", models: ["D7200", "D750", "D850", "Z5", "Z6", "Z50"] },
    { name: "Sony", models: ["Alpha a6000", "Alpha a6400", "Alpha a7 III", "RX100"] },
    { name: "Fujifilm", models: ["X-T3", "X-T4", "X100"] },
    { name: "GoPro", models: ["Hero"] },
  ],
  console: [
    { name: "Sony", models: ["PlayStation 4", "PlayStation 4 Slim", "PlayStation 4 Pro", "PlayStation 5", "PlayStation 5 Slim"] },
    { name: "Microsoft", models: ["Xbox One", "Xbox One S", "Xbox Series S", "Xbox Series X"] },
    { name: "Nintendo", models: ["Switch", "Switch OLED", "Switch Lite"] },
  ],
  audio: [
    { name: "JBL", models: ["Flip", "Charge", "Tune", "PartyBox"] },
    { name: "Sony", models: ["WH-1000XM", "SRS speaker", "Extra Bass"] },
    { name: "Samsung", models: ["Galaxy Buds", "Soundbar"] },
    { name: "Apple", models: ["AirPods", "AirPods Pro", "HomePod"] },
    { name: "Bose", models: ["QuietComfort", "SoundLink"] },
    { name: "Oraimo", models: ["Freepods", "Speaker"] },
    { name: "Logitech", models: ["Speaker", "Headset"] },
    { name: "LG", models: ["Soundbar", "XBOOM"] },
  ],
  other: [
    { name: "TP-Link", models: ["Router", "Access point", "Switch"] },
    { name: "APC", models: ["UPS"] },
    { name: "Epson", models: ["Projector"] },
    { name: "BenQ", models: ["Projector"] },
    { name: "Hikvision", models: ["CCTV camera", "NVR"] },
    { name: "Hisense", models: ["Smart TV"] },
    { name: "TCL", models: ["Smart TV"] },
    { name: "Samsung", models: ["Smart TV"] },
    { name: "LG", models: ["Smart TV"] },
  ],
};

export function brandsFor(category: DeviceCategory | ""): CatalogBrand[] {
  if (!category) return [];
  return DEVICE_CATALOG[category] ?? [];
}

export function modelsFor(category: DeviceCategory | "", brand: string): string[] {
  const match = brandsFor(category).find((item) => item.name.toLowerCase() === brand.trim().toLowerCase());
  return match?.models ?? [];
}
