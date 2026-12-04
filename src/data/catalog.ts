export type CategorySlug =
  | "smartphones"
  | "computers-laptops"
  | "tablets"
  | "printers"
  | "cameras"
  | "accessories";

export interface CategoryInfo {
  slug: CategorySlug;
  name: string;
  shortName: string;
  count: number;
  iconName:
    | "smartphone"
    | "laptop"
    | "tablet"
    | "printer"
    | "camera"
    | "headphones";
  description: string;
}

export type StockStatus = "In Stock" | "Available on Request";

export interface Product {
  id: string;
  sku: string;
  slug: string;
  name: string;
  shortName: string;
  brand: string;
  category: CategorySlug;
  categoryLabel: string;
  priceEtb: number;
  specs: string;
  status: StockStatus;
  image: string;
  imageAlt: string;
  isPopular?: boolean;
}

export const STORE_INFO = {
  name: "Gadaa Global Technologies",
  shortName: "GADAA GLOBAL",
  code: "|GGT| Addis Ababa",
  address: "Bole, Oromia Building, Ground Floor, Addis Ababa",
  shortAddress: "Bole, Oromia Building, Ground Floor",
  city: "Bole, Addis Ababa",
  phones: ["0900 011 333", "0917 669 119"],
  phoneDisplay: "0900 011 333 | 0917 669 119",
  whatsappHref:
    "https://wa.me/251900011333?text=Hello%20Gadaa%20Global%20Technologies%2C%20I%20would%20like%20to%20inquire%20about%20a%20product.",
  totalCatalogCount: 248,
} as const;

export const CATEGORIES: CategoryInfo[] = [
  {
    slug: "smartphones",
    name: "Smartphones",
    shortName: "Smartphones",
    count: 64,
    iconName: "smartphone",
    description: "Flagship and everyday 5G phones",
  },
  {
    slug: "computers-laptops",
    name: "Computers & Laptops",
    shortName: "Laptops",
    count: 76,
    iconName: "laptop",
    description: "Convertibles, workstations & desktops",
  },
  {
    slug: "tablets",
    name: "Tablets",
    shortName: "Tablets",
    count: 18,
    iconName: "tablet",
    description: "Stylus-ready and pro displays",
  },
  {
    slug: "printers",
    name: "Printers & Copiers",
    shortName: "Printers",
    count: 26,
    iconName: "printer",
    description: "Office laser & wireless all-in-ones",
  },
  {
    slug: "cameras",
    name: "Cameras",
    shortName: "Cameras",
    count: 19,
    iconName: "camera",
    description: "Full-frame mirrorless & lenses",
  },
  {
    slug: "accessories",
    name: "Accessories",
    shortName: "Accessories",
    count: 45,
    iconName: "headphones",
    description: "Audio, keyboards, mice & SSDs",
  },
];

export const PRODUCTS: Product[] = [
  {
    id: "ggt-sm-01",
    sku: "GGT-SAM-S24U",
    slug: "samsung-galaxy-s24-ultra-256gb",
    name: "Samsung Galaxy S24 Ultra 256GB",
    shortName: "Galaxy S24 Ultra",
    brand: "Samsung",
    category: "smartphones",
    categoryLabel: "Smartphones",
    priceEtb: 118500,
    specs: '6.8" AMOLED • 12GB RAM • 200MP',
    status: "In Stock",
    image: "/images/products/smartphones/samsung-galaxy-s24-ultra.jpg",
    imageAlt: "Samsung Galaxy S24 Ultra Titanium smartphone rear camera array",
    isPopular: true,
  },
  {
    id: "ggt-lp-01",
    sku: "GGT-HP-ENVY14",
    slug: "hp-envy-14-core-i7-16gb",
    name: "HP Envy 14 Intel Core i7",
    shortName: "HP Envy 14",
    brand: "HP",
    category: "computers-laptops",
    categoryLabel: "Computers & Laptops",
    priceEtb: 94000,
    specs: '14" WUXGA • 16GB RAM • 512GB SSD',
    status: "In Stock",
    image: "/images/products/laptops/hp-envy-14.jpg",
    imageAlt: "HP Envy 14 silver aluminum laptop front view",
    isPopular: true,
  },
  {
    id: "ggt-sm-02",
    sku: "GGT-APL-15PM",
    slug: "apple-iphone-15-pro-256gb",
    name: "Apple iPhone 15 Pro 256GB",
    shortName: "iPhone 15 Pro",
    brand: "Apple",
    category: "smartphones",
    categoryLabel: "Smartphones",
    priceEtb: 134900,
    specs: '6.1" ProMotion • A17 Pro • Titanium',
    status: "In Stock",
    image: "/images/products/smartphones/iphone-15-pro.png",
    imageAlt: "Apple iPhone 15 Pro front and rear camera view",
    isPopular: true,
  },
  {
    id: "ggt-pr-01",
    sku: "GGT-HP-8022E",
    slug: "hp-officejet-pro-8022e-all-in-one",
    name: "HP OfficeJet Pro 8022e All-in-One",
    shortName: "OfficeJet Pro 8022e",
    brand: "HP",
    category: "printers",
    categoryLabel: "Printers & Copiers",
    priceEtb: 28900,
    specs: "Print / Scan / Copy • Wi-Fi • Duplex",
    status: "In Stock",
    image: "/images/products/printers/hp-officejet-pro-8022e.jpg",
    imageAlt: "HP OfficeJet Pro 8022e wireless multifunction office printer",
    isPopular: true,
  },
  {
    id: "ggt-lp-02",
    sku: "GGT-APL-MBP16",
    slug: "apple-macbook-pro-16-m1-pro",
    name: 'Apple MacBook Pro 16" M1 Pro',
    shortName: 'MacBook Pro 16"',
    brand: "Apple",
    category: "computers-laptops",
    categoryLabel: "Computers & Laptops",
    priceEtb: 198000,
    specs: "16GB Unified • 512GB SSD • Liquid Retina XDR",
    status: "Available on Request",
    image: "/images/products/laptops/macbook-pro-16.jpg",
    imageAlt: "Apple MacBook Pro 16-inch Space Gray laptop",
  },
  {
    id: "ggt-pc-01",
    sku: "GGT-APL-IMAC24",
    slug: "apple-imac-24-m1-all-in-one",
    name: 'Apple iMac 24" 4.5K All-in-One',
    shortName: 'iMac 24" 4.5K',
    brand: "Apple",
    category: "computers-laptops",
    categoryLabel: "Computers & Laptops",
    priceEtb: 165000,
    specs: '24" 4.5K Retina • M1 Chip • Magic Keyboard',
    status: "In Stock",
    image: "/images/products/computers/imac-24-desktop.jpg",
    imageAlt: "Apple iMac 24-inch blue all-in-one desktop computer",
  },
  {
    id: "ggt-tb-01",
    sku: "GGT-SAM-TABS9",
    slug: "samsung-galaxy-tab-s9-128gb",
    name: 'Samsung Galaxy Tab S9 11" + S Pen',
    shortName: "Galaxy Tab S9",
    brand: "Samsung",
    category: "tablets",
    categoryLabel: "Tablets",
    priceEtb: 78500,
    specs: '11" Dynamic AMOLED 2X • 8GB • S Pen',
    status: "In Stock",
    image: "/images/products/tablets/samsung-galaxy-tab-s9.png",
    imageAlt: "Samsung Galaxy Tab S9 tablet with S Pen stylus",
  },
  {
    id: "ggt-cm-01",
    sku: "GGT-SNY-A7R4",
    slug: "sony-alpha-7r-iv-mirrorless-body-kit",
    name: "Sony Alpha 7R IV Full-Frame Kit",
    shortName: "Sony Alpha 7R IV",
    brand: "Sony",
    category: "cameras",
    categoryLabel: "Cameras",
    priceEtb: 245000,
    specs: "61MP Full-Frame • 4K HDR • ZEISS 55mm",
    status: "Available on Request",
    image: "/images/products/cameras/sony-alpha-7r-iv.jpg",
    imageAlt: "Sony Alpha 7R IV mirrorless camera with ZEISS 55mm lens",
  },
  {
    id: "ggt-pr-02",
    sku: "GGT-HP-LJ4100",
    slug: "hp-laserjet-enterprise-mono-printer",
    name: "HP LaserJet Enterprise Mono Printer",
    shortName: "HP LaserJet Mono",
    brand: "HP",
    category: "printers",
    categoryLabel: "Printers & Copiers",
    priceEtb: 42500,
    specs: "High-Volume Mono Laser • Ethernet • Duplex",
    status: "In Stock",
    image: "/images/products/printers/hp-laserjet-printer.png",
    imageAlt: "HP LaserJet enterprise monochrome office printer",
  },
  {
    id: "ggt-ac-01",
    sku: "GGT-BSE-QC25",
    slug: "bose-quietcomfort-anc-headphones",
    name: "Bose QuietComfort ANC Headphones",
    shortName: "Bose QuietComfort",
    brand: "Bose",
    category: "accessories",
    categoryLabel: "Accessories",
    priceEtb: 21500,
    specs: "Active Noise Cancelling • Travel Case",
    status: "In Stock",
    image: "/images/products/accessories/bose-anc-headphones.jpg",
    imageAlt: "Bose QuietComfort noise cancelling headphones with carry case",
  },
  {
    id: "ggt-ac-02",
    sku: "GGT-KYC-K8",
    slug: "keychron-k8-wireless-mechanical-keyboard",
    name: "Keychron K8 Wireless Mechanical",
    shortName: "Keychron K8 TKL",
    brand: "Keychron",
    category: "accessories",
    categoryLabel: "Accessories",
    priceEtb: 14800,
    specs: "Tenkeyless • Bluetooth 5.1 / USB-C • Mac/Win",
    status: "In Stock",
    image: "/images/products/accessories/keychron-k8-keyboard.jpg",
    imageAlt: "Keychron K8 wireless tenkeyless mechanical keyboard",
  },
  {
    id: "ggt-ac-03",
    sku: "GGT-LOG-MX3S",
    slug: "logitech-mx-master-3s-wireless-mouse",
    name: "Logitech MX Master 3S Mouse",
    shortName: "Logitech MX Master 3S",
    brand: "Logitech",
    category: "accessories",
    categoryLabel: "Accessories",
    priceEtb: 12900,
    specs: "8000 DPI Sensor • Quiet Clicks • USB-C",
    status: "In Stock",
    image: "/images/products/accessories/logitech-mx-master-3s.jpg",
    imageAlt: "Logitech MX Master 3S ergonomic wireless mouse",
  },
  {
    id: "ggt-ac-04",
    sku: "GGT-SAM-T7S4",
    slug: "samsung-t7-shield-portable-ssd-4tb",
    name: "Samsung T7 Shield Portable SSD",
    shortName: "Samsung T7 Shield",
    brand: "Samsung",
    category: "accessories",
    categoryLabel: "Accessories",
    priceEtb: 34500,
    specs: "4TB NVMe • IP65 Rugged • 1050MB/s USB 3.2",
    status: "In Stock",
    image: "/images/products/accessories/samsung-t7-shield-ssd.jpg",
    imageAlt: "Samsung T7 Shield rugged portable external SSD",
  },
];

export function formatEtb(amount: number): string {
  return `ETB ${amount.toLocaleString("en-US")}`;
}
