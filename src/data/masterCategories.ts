/**
 * @license
 * Etotuku (এখানেই / এতটুকু) — Master Category Taxonomies (New, Used, Rental A–W, Lost & Found A–G)
 */

import { DynamicCategory, ClassifiedCondition, LostFoundCategory } from '../types/index.ts';

export interface MasterSubcategory {
  slug: string;
  nameBn: string;
  nameEn: string;
}

export interface MasterCategoryDef {
  id: string;
  slug: string;
  nameBn: string;
  nameEn: string;
  iconName: string;
  defaultImage: string;
  customFields: string[];
  pricingMethods?: string[];
  subcategories: MasterSubcategory[];
}

export const USED_CONDITION_OPTIONS: { value: ClassifiedCondition; labelBn: string; labelEn: string }[] = [
  { value: 'like_new', labelBn: 'নতুনের মতো (Like New)', labelEn: 'Like New' },
  { value: 'excellent', labelBn: 'খুব ভালো (Excellent)', labelEn: 'Excellent' },
  { value: 'good', labelBn: 'ভালো (Good)', labelEn: 'Good' },
  { value: 'fair', labelBn: 'মোটামুটি (Fair)', labelEn: 'Fair' },
  { value: 'needs_repair', labelBn: 'মেরামত প্রয়োজন', labelEn: 'Needs Repair' },
  { value: 'reconditioned', labelBn: 'রিকন্ডিশন্ড', labelEn: 'Reconditioned' },
  { value: 'used', labelBn: 'পুরাতন / ব্যবহৃত', labelEn: 'Used' },
  { value: 'for_parts', labelBn: 'খুচরা যন্ত্রাংশের জন্য', labelEn: 'For Parts' }
];

export const NEW_PRODUCT_CATEGORIES: MasterCategoryDef[] = [
  {
    id: 'new_electronics',
    slug: 'new_electronics',
    nameBn: 'নতুন ইলেকট্রনিক্স ও ল্যাপটপ',
    nameEn: 'New Electronics & Laptops',
    iconName: 'Laptop',
    defaultImage: '/assets/images/asus_vivobook_new_laptop_1794989915029.jpg',
    customFields: ['Brand', 'Model', 'Warranty'],
    subcategories: [
      { slug: 'new-laptops', nameBn: 'নতুন ল্যাপটপ ও ডেস্কটপ', nameEn: 'New Laptops & Desktops' },
      { slug: 'new-smartphones', nameBn: 'অফিসিয়াল স্মার্টফোন', nameEn: 'Official Smartphones' },
      { slug: 'new-cameras', nameBn: 'নতুন ক্যামেরা ও লেন্স', nameEn: 'New Cameras & Lenses' },
      { slug: 'new-printers', nameBn: 'প্রিন্টার ও অফিস গিয়ার', nameEn: 'Printers & Office Gear' }
    ]
  },
  {
    id: 'new_gadgets',
    slug: 'new_gadgets',
    nameBn: 'স্মার্ট গ্যাজেট ও অ্যাক্সেসরিজ',
    nameEn: 'Smart Gadgets & Accessories',
    iconName: 'Smartphone',
    defaultImage: '/assets/images/new_anker_powerbank_gan_1796073004.jpg',
    customFields: ['Brand', 'Model', 'Warranty'],
    subcategories: [
      { slug: 'powerbank-chargers', nameBn: 'পাওয়ারব্যাংক ও GaN চার্জার', nameEn: 'Powerbanks & Chargers' },
      { slug: 'smartwatches', nameBn: 'স্মার্টওয়াচ ও ইয়ারবাডস', nameEn: 'Smartwatches & Earbuds' },
      { slug: 'smart-security', nameBn: 'ওয়াইফাই ক্যামেরা ও স্মার্ট লক', nameEn: 'Smart Security & Locks' }
    ]
  },
  {
    id: 'new_home_kitchen',
    slug: 'new_home_kitchen',
    nameBn: 'নতুন হোম ও কিচেন অ্যাপ্লায়েন্স',
    nameEn: 'New Home & Kitchen Appliances',
    iconName: 'Home',
    defaultImage: '/assets/images/new_airfryer_induction_set_1796073005.jpg',
    customFields: ['Brand', 'Capacity', 'Warranty'],
    subcategories: [
      { slug: 'kitchen-appliances', nameBn: 'এয়ার ফ্রায়ার ও ইনডাকশন', nameEn: 'Air Fryer & Induction' },
      { slug: 'fridge-washer', nameBn: 'ফ্রিজ ও ওয়াশিং মেশিন', nameEn: 'Fridge & Washer' },
      { slug: 'home-decor', nameBn: 'হোম ডেকোর ও টব', nameEn: 'Home Decor & Planters' }
    ]
  },
  {
    id: 'new_furniture',
    slug: 'new_furniture',
    nameBn: 'নতুন ফার্নিচার ও অফিস চেয়ার',
    nameEn: 'New Furniture & Office Chairs',
    iconName: 'Armchair',
    defaultImage: '/assets/images/new_ergonomic_office_chair_408.jpg',
    customFields: ['Material', 'Dimensions', 'Delivery'],
    subcategories: [
      { slug: 'ergonomic-chairs', nameBn: 'অফিস ও গেমিং চেয়ার', nameEn: 'Office & Gaming Chairs' },
      { slug: 'teak-furniture', nameBn: 'সেগুন কাঠের নতুন ফার্নিচার', nameEn: 'New Teak Furniture' }
    ]
  },
  {
    id: 'new_fashion',
    slug: 'new_fashion',
    nameBn: 'নতুন ফ্যাশন, পোশাক ও ঘড়ি',
    nameEn: 'New Fashion, Apparel & Watches',
    iconName: 'Shirt',
    defaultImage: '/assets/images/new_cotton_shirt_jeans_406.jpg',
    customFields: ['Size', 'Fabric', 'Brand'],
    subcategories: [
      { slug: 'mens-apparel', nameBn: 'পুরুষদের পোশাক ও পাঞ্জাবি', nameEn: 'Mens Apparel & Panjabi' },
      { slug: 'watches-sunglasses', nameBn: 'ব্র্যান্ডেড ঘড়ি ও সানগ্লাস', nameEn: 'Watches & Sunglasses' },
      { slug: 'bags-sneakers', nameBn: 'ব্যাগপ্যাক ও স্নিকার্স', nameEn: 'Backpacks & Sneakers' }
    ]
  },
  {
    id: 'new_beauty_health',
    slug: 'new_beauty_health',
    nameBn: 'বিউটি, স্কিনকেয়ার ও স্বাস্থ্যসেবা',
    nameEn: 'Beauty, Skincare & Healthcare',
    iconName: 'Heart',
    defaultImage: '/assets/images/new_saffron_skincare_box_1796073003.jpg',
    customFields: ['Brand', 'Origin', 'Expiry'],
    subcategories: [
      { slug: 'skincare-combo', nameBn: 'অর্গানিক স্কিনকেয়ার', nameEn: 'Organic Skincare' },
      { slug: 'medical-devices', nameBn: 'অক্সিজেন কনসেন্ট্রেটর ও মেডিকেল', nameEn: 'Medical Devices' }
    ]
  },
  {
    id: 'new_automotive',
    slug: 'new_automotive',
    nameBn: 'নতুন বাইক, গাড়ি ও কার গ্যাজেট',
    nameEn: 'New Vehicles & Car Gadgets',
    iconName: 'Car',
    defaultImage: '/assets/images/new_car_inflator_dashcam_1796073008.jpg',
    customFields: ['Brand', 'Model', 'Year'],
    subcategories: [
      { slug: 'car-dashcam-tools', nameBn: 'ড্যাশক্যাম ও টায়ার ইনফ্লেটর', nameEn: 'Dashcams & Inflators' },
      { slug: 'new-motorcycles', nameBn: 'ব্র্যান্ড নিউ মোটরসাইকেল', nameEn: 'Brand New Motorcycles' }
    ]
  },
  {
    id: 'new_agriculture',
    slug: 'new_agriculture',
    nameBn: 'কৃষি যন্ত্রপাতি ও ছাদবাগান',
    nameEn: 'Agri Machinery & Gardening',
    iconName: 'Sprout',
    defaultImage: '/assets/images/sonalika_tractor_rotavator_1794989915078.jpg',
    customFields: ['Brand', 'Power', 'Origin'],
    subcategories: [
      { slug: 'farm-machinery', nameBn: 'ট্রাক্টর, পাওয়ার টিলার ও পাম্প', nameEn: 'Tractors & Pumps' },
      { slug: 'rooftop-gardening', nameBn: 'ছাদবাগান বীজ ও কম্পোস্ট', nameEn: 'Rooftop Seeds & Compost' }
    ]
  },
  {
    id: 'new_sports_fitness',
    slug: 'new_sports_fitness',
    nameBn: 'খেলাধুলা ও ফিটনেস সরঞ্জাম',
    nameEn: 'Sports & Fitness Gear',
    iconName: 'Dumbbell',
    defaultImage: '/assets/images/new_dumbbell_fitness_set_410.jpg',
    customFields: ['Brand', 'Weight', 'Material'],
    subcategories: [
      { slug: 'gym-dumbbell', nameBn: 'ডাম্বেল ও ট্রেডমিল', nameEn: 'Dumbbells & Treadmills' },
      { slug: 'cricket-sports', nameBn: 'ক্রিকেট কিট ও স্পোর্টস', nameEn: 'Cricket & Sports Kits' }
    ]
  },
  {
    id: 'new_baby_kids',
    slug: 'new_baby_kids',
    nameBn: 'শিশু ও খেলনা সামগ্রী',
    nameEn: 'Baby Gear & Kids Toys',
    iconName: 'Smile',
    defaultImage: '/assets/images/new_kids_electric_jeep_409.jpg',
    customFields: ['AgeGroup', 'Battery', 'Safety'],
    subcategories: [
      { slug: 'kids-electric-cars', nameBn: 'ইলেকট্রিক জিপ ও স্ট্রলার', nameEn: 'Kids Jeeps & Strollers' }
    ]
  },
  {
    id: 'new_books_edu',
    slug: 'new_books_edu',
    nameBn: 'বই, স্টেশনারি ও শিক্ষা',
    nameEn: 'Books & Stationery',
    iconName: 'BookOpen',
    defaultImage: '/assets/images/bcs_books_stack_1794989749869.jpg',
    customFields: ['Publisher', 'Edition'],
    subcategories: [
      { slug: 'bcs-academic', nameBn: 'বিসিএস ও একাডেমিক বই', nameEn: 'BCS & Academic Books' }
    ]
  },
  {
    id: 'new_tools_industrial',
    slug: 'new_tools_industrial',
    nameBn: 'হার্ডওয়্যার, ড্রিল ও কনস্ট্রাকশন',
    nameEn: 'Tools & Industrial Hardware',
    iconName: 'Wrench',
    defaultImage: '/assets/images/cordless_drill_toolkit_1794989749770.jpg',
    customFields: ['Brand', 'Power'],
    subcategories: [
      { slug: 'drill-tools', nameBn: 'ড্রিল টুলকিট ও মিক্সার', nameEn: 'Drill Toolkits & Mixers' }
    ]
  },
  {
    id: 'new_wholesale_b2b',
    slug: 'new_wholesale_b2b',
    nameBn: 'পাইকারি ও স্টক লট (Wholesale)',
    nameEn: 'Wholesale & B2B Stock Lots',
    iconName: 'PackageCheck',
    defaultImage: '/assets/images/wholesale_gadget_stock_lot_1794989913134.jpg',
    customFields: ['MinOrderQty', 'UnitCost'],
    subcategories: [
      { slug: 'gadget-stock-lots', nameBn: 'হোলসেল গ্যাজেট লট', nameEn: 'Wholesale Gadget Lots' }
    ]
  },
  {
    id: 'new_business_pos',
    slug: 'new_business_pos',
    nameBn: 'ব্যবসায়িক ও পস হার্ডওয়্যার',
    nameEn: 'Business & POS Hardware',
    iconName: 'Store',
    defaultImage: '/assets/images/restaurant_pos_terminal_1794989789204.jpg',
    customFields: ['Brand', 'Model'],
    subcategories: [
      { slug: 'pos-terminals', nameBn: 'রেস্টুরেন্ট পস ও প্রিন্টার', nameEn: 'POS Terminals & Scanners' }
    ]
  }
];

export const USED_PRODUCT_CATEGORIES: MasterCategoryDef[] = [
  {
    id: 'used_electronics',
    slug: 'used_electronics',
    nameBn: 'ব্যবহৃত ল্যাপটপ, ফোন ও ক্যামেরা',
    nameEn: 'Used Laptops, Mobiles & Cameras',
    iconName: 'Laptop',
    defaultImage: '/assets/images/used_laptop_smartphone_1794510852197.jpg',
    customFields: ['Brand', 'Model', 'UsageDuration', 'Defects'],
    subcategories: [
      { slug: 'used-laptops', nameBn: 'ব্যবহৃত ল্যাপটপ ও ম্যাকবুক', nameEn: 'Used Laptops & MacBooks' },
      { slug: 'used-phones', nameBn: 'ব্যবহৃত আইফোন ও স্মার্টফোন', nameEn: 'Used Phones & iPhones' },
      { slug: 'used-cameras', nameBn: 'ব্যবহৃত ক্যামেরা ও গিয়ার', nameEn: 'Used Cameras & Lenses' },
      { slug: 'used-ac-appliances', nameBn: 'ব্যবহৃত এসি, ফ্রিজ ও টিভি', nameEn: 'Used AC, Fridge & TV' }
    ]
  },
  {
    id: 'used_vehicles',
    slug: 'used_vehicles',
    nameBn: 'পুরাতন গাড়ি, বাইক ও সাইকেল',
    nameEn: 'Used Cars, Bikes & Bicycles',
    iconName: 'Car',
    defaultImage: '/assets/images/classified_suv_honda_vezel_1794560618333.jpg',
    customFields: ['Brand', 'Model', 'PurchaseYear', 'Mileage'],
    subcategories: [
      { slug: 'used-cars', nameBn: 'পুরাতন ও রিকন্ডিশন্ড গাড়ি', nameEn: 'Used & Reconditioned Cars' },
      { slug: 'used-bikes', nameBn: 'ব্যবহৃত মোটরসাইকেল', nameEn: 'Used Motorcycles' },
      { slug: 'used-bicycles', nameBn: 'গিয়ার সাইকেল ও ই-বাইক', nameEn: 'Used Bicycles' }
    ]
  },
  {
    id: 'used_furniture',
    slug: 'used_furniture',
    nameBn: 'ব্যবহৃত ফার্নিচার ও বাসার সামগ্রী',
    nameEn: 'Used Furniture & Home Goods',
    iconName: 'Armchair',
    defaultImage: '/assets/images/classified_modern_sofa_set_1794560620441.jpg',
    customFields: ['Material', 'UsageDuration'],
    subcategories: [
      { slug: 'used-sofas-beds', nameBn: 'খাটের সেট ও সোফা', nameEn: 'Beds & Sofa Sets' },
      { slug: 'used-tables-desks', nameBn: 'ডাইনিং টেবিল ও স্টাডি ডেস্ক', nameEn: 'Dining Tables & Study Desks' }
    ]
  },
  {
    id: 'used_agriculture',
    slug: 'used_agriculture',
    nameBn: 'ব্যবহৃত কৃষি যন্ত্র, জেনারেটর ও পাম্প',
    nameEn: 'Used Agri Machinery & Generators',
    iconName: 'Tractor',
    defaultImage: '/assets/images/used_diesel_generator_set_416.jpg',
    customFields: ['Brand', 'Power', 'UsageDuration'],
    subcategories: [
      { slug: 'used-generators', nameBn: 'ডিজেল জেনারেটর ও মেশিন', nameEn: 'Used Generators' },
      { slug: 'used-agri-tools', nameBn: 'ধান মাড়াই ও সেচ মেশিন', nameEn: 'Paddy Threshers & Pumps' }
    ]
  },
  {
    id: 'used_fashion_lifestyle',
    slug: 'used_fashion_lifestyle',
    nameBn: 'ব্যবহৃত ঘড়ি, গিটার ও শখের সামগ্রী',
    nameEn: 'Used Watches, Instruments & Hobbies',
    iconName: 'Watch',
    defaultImage: '/assets/images/used_casio_edifice_watch_415.jpg',
    customFields: ['Brand', 'Model', 'Condition'],
    subcategories: [
      { slug: 'used-watches', nameBn: 'ব্যবহৃত ব্র্যান্ডেড ঘড়ি', nameEn: 'Used Watches' },
      { slug: 'used-instruments', nameBn: 'গিটার ও বাদ্যযন্ত্র', nameEn: 'Guitars & Musical Instruments' },
      { slug: 'used-bridal-wear', nameBn: 'বিয়ের শেরওয়ানি ও লেহেঙ্গা', nameEn: 'Sherwani & Lehenga' }
    ]
  },
  {
    id: 'used_tools_business',
    slug: 'used_tools_business',
    nameBn: 'ব্যবহৃত দোকান, অফিস ও পস ইকুইপমেন্ট',
    nameEn: 'Used Office & Commercial Equipment',
    iconName: 'Briefcase',
    defaultImage: '/assets/images/office_workstation_kit_1794989787850.jpg',
    customFields: ['Brand', 'UsageDuration'],
    subcategories: [
      { slug: 'used-office-sets', nameBn: 'অফিস ওয়ার্কস্টেশন ও র‍্যাক', nameEn: 'Office Workstations & Racks' }
    ]
  }
];

export const MASTER_RENTAL_CATEGORIES: MasterCategoryDef[] = [
  {
    id: 'house_accommodation',
    slug: 'house_accommodation',
    nameBn: 'ক. রুম, সিট, মেস ও ফ্ল্যাট/বাড়ি ভাড়া',
    nameEn: 'Room, Seat, Mess & Flat/House Rent',
    iconName: 'Home',
    defaultImage: '/assets/images/classified_flat_living_dhanmondi_1794560621662.jpg',
    customFields: ['SizeSqFt', 'Bedrooms', 'Floor', 'Furnishing'],
    pricingMethods: ['monthly', 'daily'],
    subcategories: [
      { slug: 'family-flat', nameBn: 'ফ্যামিলি ফ্ল্যাট / বাসা ভাড়া', nameEn: 'Family Flat / House' },
      { slug: 'bachelor-seat', nameBn: 'ব্যাচেলর / ছাত্রী মেস সিট', nameEn: 'Bachelor / Student Seat' },
      { slug: 'furnished-room', nameBn: 'ফার্নিশড সাবলেট রুম', nameEn: 'Furnished Sublet Room' },
      { slug: 'duplex-villa', nameBn: 'ডুপ্লেক্স ও পূর্ণাঙ্গ বাড়ি', nameEn: 'Duplex & Full Villa' }
    ]
  },
  {
    id: 'land_space_structures',
    slug: 'land_space_structures',
    nameBn: 'খ. জমি, গুদাম, গ্যারেজ ও খোলা স্থান ভাড়া',
    nameEn: 'Land, Warehouse, Garage & Open Space',
    iconName: 'Building2',
    defaultImage: '/assets/images/rental_warehouse_storage_bd_1794560616530.jpg',
    customFields: ['AreaSqFt', 'RoadWidth', 'Security'],
    pricingMethods: ['monthly', 'yearly'],
    subcategories: [
      { slug: 'warehouse-godown', nameBn: 'গুদাম ও স্টোরেজ স্পেস', nameEn: 'Warehouse & Storage' },
      { slug: 'car-garage', nameBn: 'কভার্ড কার পার্কিং ও গ্যারেজ', nameEn: 'Covered Car Garage' },
      { slug: 'commercial-plot', nameBn: 'খোলা জমি ও ফ্যাক্টরি শেড', nameEn: 'Open Land & Shed' }
    ]
  },
  {
    id: 'shop_commercial_business',
    slug: 'shop_commercial_business',
    nameBn: 'গ. দোকান, শোরুম, অফিস ও হোটেল রিসোর্ট',
    nameEn: 'Shop, Showroom, Office & Hotel Resort',
    iconName: 'Store',
    defaultImage: '/assets/images/rental_retail_shop_market_1794560617103.jpg',
    customFields: ['AreaSqFt', 'Floor', 'Frontage'],
    pricingMethods: ['monthly', 'daily'],
    subcategories: [
      { slug: 'retail-shop', nameBn: 'মার্কেট দোকান ও শোরুম', nameEn: 'Retail Shop & Showroom' },
      { slug: 'coworking-office', nameBn: 'অফিস ও কো-ওয়ার্কিং স্পেস', nameEn: 'Office & Co-working Space' },
      { slug: 'hotel-resort-room', nameBn: 'হোটেল ও রিসোর্ট রুম', nameEn: 'Hotel & Resort Room' }
    ]
  },
  {
    id: 'vehicles_transport',
    slug: 'vehicles_transport',
    nameBn: 'ঘ. গাড়ি, মাইক্রোবাস, বাইক, পিকআপ ও নৌযান',
    nameEn: 'Cars, Microbus, Bikes, Pickups & Boats',
    iconName: 'Car',
    defaultImage: '/assets/images/rental_bike_microbus_fleet_1794989917093.jpg',
    customFields: ['BrandModel', 'DriverIncluded', 'FuelPolicy'],
    pricingMethods: ['hourly', 'daily', 'monthly'],
    subcategories: [
      { slug: 'wedding-sedan', nameBn: 'বিয়ের হাইব্রিড সেডান গাড়ি', nameEn: 'Wedding Hybrid Sedan' },
      { slug: 'microbus-suv', nameBn: 'মাইক্রোবাস ও এসইউভি ভাড়া', nameEn: 'Microbus & SUV' },
      { slug: 'pickup-truck', nameBn: 'বাসা বদল পিকআপ ও ট্রাক', nameEn: 'Moving Pickup & Truck' },
      { slug: 'motorcycle-speedboat', nameBn: 'মোটরসাইকেল ও স্পিডবোট', nameEn: 'Motorcycle & Speedboat' }
    ]
  },
  {
    id: 'digital_assets_services',
    slug: 'digital_assets_services',
    nameBn: 'ঙ. ওয়েবসাইট, সফটওয়্যার, সার্ভার ও ডোমেইন',
    nameEn: 'Websites, Software, SaaS & Domains',
    iconName: 'Globe',
    defaultImage: '/assets/images/rental_website_domain_saas_1794560618557.jpg',
    customFields: ['Platform', 'Bandwidth', 'Support'],
    pricingMethods: ['monthly', 'yearly'],
    subcategories: [
      { slug: 'ecommerce-saas', nameBn: 'ই-কমার্স সাইট ও পস সফটওয়্যার', nameEn: 'E-commerce SaaS & POS' },
      { slug: 'landing-domain', nameBn: 'ল্যান্ডিং পেইজ ও প্রিমিয়াম ডোমেইন', nameEn: 'Landing Page & Domain' }
    ]
  },
  {
    id: 'livestock_pets_animals',
    slug: 'livestock_pets_animals',
    nameBn: 'চ. গবাদিপশু, খামার ও পশু-পাখি ভাড়া',
    nameEn: 'Livestock, Farm & Pet Rentals',
    iconName: 'Sparkles',
    defaultImage: '/assets/images/rental_livestock_farm_birds_1794560619165.jpg',
    customFields: ['Species', 'CareGuide'],
    pricingMethods: ['daily', 'monthly', 'seasonal'],
    subcategories: [
      { slug: 'event-horse-animals', nameBn: 'ইভেন্টের ঘোড়া ও খামার প্রজেক্ট', nameEn: 'Event Horses & Farm Share' }
    ]
  },
  {
    id: 'camera_photography',
    slug: 'camera_photography',
    nameBn: 'ছ. ক্যামেরা, গিম্বল, লেন্স ও স্টুডিও লাইট',
    nameEn: 'Camera, Gimbal & Studio Lights',
    iconName: 'Camera',
    defaultImage: '/assets/images/cinema_camera_gimbal_rent_1794989944093.jpg',
    customFields: ['BrandModel', 'LensIncluded'],
    pricingMethods: ['daily', 'hourly'],
    subcategories: [
      { slug: 'cinema-camera', nameBn: 'সিনেমা ক্যামেরা ও সনি A7III', nameEn: 'Cinema Camera & Sony A7III' },
      { slug: 'gimbal-lighting', nameBn: 'গিম্বল, ড্রোন ও স্টুডিও লাইট', nameEn: 'Gimbal & Studio Lights' }
    ]
  },
  {
    id: 'home_electronics_appliances',
    slug: 'home_electronics_appliances',
    nameBn: 'জ. টিভি, এসি, ফ্রিজ, প্রজেক্টর ও ওয়াশিং মেশিন',
    nameEn: 'TV, AC, Fridge & Projectors',
    iconName: 'Tv',
    defaultImage: '/assets/images/rent_smart_tv_standing_ac_421.jpg',
    customFields: ['BrandModel', 'Capacity'],
    pricingMethods: ['daily', 'monthly', 'event'],
    subcategories: [
      { slug: 'standing-ac-tv', nameBn: 'ইভেন্ট স্ট্যান্ডিং এসি ও স্মার্ট টিভি', nameEn: 'Standing AC & Smart TV' },
      { slug: 'seminar-projector', nameBn: 'সেমিনার প্রজেক্টর ও স্ক্রিন', nameEn: 'Seminar Projector & Screen' }
    ]
  },
  {
    id: 'sound_light_entertainment',
    slug: 'sound_light_entertainment',
    nameBn: 'ঝ. সাউন্ড সিস্টেম, জেনারেটর ও স্টেজ লাইটিং',
    nameEn: 'Sound System, Generator & Stage Light',
    iconName: 'Music',
    defaultImage: '/assets/images/jbl_sound_generator_rent_1794989944537.jpg',
    customFields: ['Wattage', 'OperatorIncluded'],
    pricingMethods: ['event', 'daily'],
    subcategories: [
      { slug: 'jbl-sound-system', nameBn: 'JBL সাউন্ড সিস্টেম ও মাইক', nameEn: 'JBL Sound System' },
      { slug: 'stage-beam-lights', nameBn: 'স্টেজ বিম লাইট ও ডিজে গিয়ার', nameEn: 'Stage Beam Lights & DJ' }
    ]
  },
  {
    id: 'agri_farm_rural',
    slug: 'agri_farm_rural',
    nameBn: 'ঞ. ট্রাক্টর, হারভেস্টার, পাওয়ার টিলার ও সেচ পাম্প',
    nameEn: 'Tractor, Harvester & Agri Pumps',
    iconName: 'Tractor',
    defaultImage: '/assets/images/rent_combine_harvester_field_423.jpg',
    customFields: ['EnginePower', 'Operator'],
    pricingMethods: ['hourly', 'daily', 'seasonal'],
    subcategories: [
      { slug: 'combine-harvester', nameBn: 'কম্বাইন হারভেস্টার ও ট্রাক্টর', nameEn: 'Combine Harvester & Tractor' },
      { slug: 'irrigation-pump', nameBn: 'ডিজেল সেচ পাম্প', nameEn: 'Diesel Irrigation Pump' }
    ]
  },
  {
    id: 'construction_industrial',
    slug: 'construction_industrial',
    nameBn: 'ট. কনস্ট্রাকশন মিক্সার, স্ক্যাফোল্ডিং ও ড্রিল',
    nameEn: 'Concrete Mixers, Scaffolding & Drills',
    iconName: 'Hammer',
    defaultImage: '/assets/images/concrete_mixer_site_1794989750265.jpg',
    customFields: ['Capacity', 'SafetyCheck'],
    pricingMethods: ['daily', 'weekly', 'monthly'],
    subcategories: [
      { slug: 'concrete-mixer', nameBn: 'কংক্রিট মিক্সার ও ভাইব্রেটর', nameEn: 'Concrete Mixer & Vibrator' }
    ]
  },
  {
    id: 'sports_gym_hobby',
    slug: 'sports_gym_hobby',
    nameBn: 'ঠ. ট্রেডমিল, স্পোর্টস কিট ও ক্যাম্পিং টেন্ট',
    nameEn: 'Treadmill, Sports & Camping Tent',
    iconName: 'Dumbbell',
    defaultImage: '/assets/images/treadmill_home_gym_1794989752832.jpg',
    customFields: ['Condition', 'WeightLimit'],
    pricingMethods: ['daily', 'monthly'],
    subcategories: [
      { slug: 'home-treadmill', nameBn: 'হোম জিম ও ট্রেডমিল', nameEn: 'Home Gym & Treadmill' }
    ]
  },
  {
    id: 'medical_healthcare',
    slug: 'medical_healthcare',
    nameBn: 'ড. অক্সিজেন কনসেন্ট্রেটর, হুইলচেয়ার ও বেড',
    nameEn: 'Oxygen Concentrator & Medical Bed',
    iconName: 'HeartPulse',
    defaultImage: '/assets/images/oxygen_concentrator_medical_1794989751993.jpg',
    customFields: ['CapacityLPM', 'Sanitized'],
    pricingMethods: ['daily', 'weekly', 'monthly'],
    subcategories: [
      { slug: 'oxygen-support', nameBn: 'অক্সিজেন মেশিন ও মেডিকেল বেড', nameEn: 'Oxygen & Hospital Bed' }
    ]
  },
  {
    id: 'factory_workshop_equipment',
    slug: 'factory_workshop_equipment',
    nameBn: 'ঢ. ফ্যাক্টরি জেনারেটর, ওয়েল্ডিং ও কম্প্রেসর',
    nameEn: 'Factory Generator & Workshop Tools',
    iconName: 'Factory',
    defaultImage: '/assets/images/used_diesel_generator_set_416.jpg',
    customFields: ['PowerKVA', 'FuelType'],
    pricingMethods: ['daily', 'monthly'],
    subcategories: [
      { slug: 'diesel-generator', nameBn: 'শিল্প জেনারেটর ও ওয়েল্ডিং', nameEn: 'Diesel Generator & Welding' }
    ]
  },
  {
    id: 'education_office_training',
    slug: 'education_office_training',
    nameBn: 'ণ. ট্রেনিং রুম, কনফারেন্স হল ও প্রজেক্টর',
    nameEn: 'Training Room, Conference & Projector',
    iconName: 'GraduationCap',
    defaultImage: '/assets/images/rent_coworking_meeting_room_1796073019.jpg',
    customFields: ['SeatCapacity', 'AC_WiFi'],
    pricingMethods: ['hourly', 'daily'],
    subcategories: [
      { slug: 'meeting-training-hall', nameBn: 'মিটিং ও ট্রেনিং সেমিনার রুম', nameEn: 'Meeting & Training Hall' }
    ]
  },
  {
    id: 'shamiana_pandal_events',
    slug: 'shamiana_pandal_events',
    nameBn: 'ত. শামিয়ানা, প্যান্ডেল, চেয়ার-টেবিল ও স্টেজ',
    nameEn: 'Shamiana, Pandal, Chairs & Stage',
    iconName: 'Tent',
    defaultImage: '/assets/images/wedding_pandal_shamiana_stage_1794989917054.jpg',
    customFields: ['GuestCapacity', 'Waterproof'],
    pricingMethods: ['event', 'daily'],
    subcategories: [
      { slug: 'wedding-pandal', nameBn: 'বিয়ে ও অনুষ্ঠানের প্যান্ডেল সেটআপ', nameEn: 'Wedding Pandal Setup' }
    ]
  },
  {
    id: 'decorator_inauguration',
    slug: 'decorator_inauguration',
    nameBn: 'থ. ফ্লাওয়ার আর্চ, উদ্বোধনী গেট ও ডেকোরেটর',
    nameEn: 'Flower Arch, Gate & Decorators',
    iconName: 'Sparkles',
    defaultImage: '/assets/images/rent_flower_arch_inauguration_1796073015.jpg',
    customFields: ['SetupIncluded', 'Theme'],
    pricingMethods: ['event', 'daily'],
    subcategories: [
      { slug: 'inauguration-arch', nameBn: 'উদ্বোধনী ফ্লাওয়ার আর্চ ও গেট', nameEn: 'Inauguration Flower Arch' }
    ]
  },
  {
    id: 'drama_cinema_cultural',
    slug: 'drama_cinema_cultural',
    nameBn: 'দ. নাটক ও সিনেমার শুটিং সেট ও গ্রিনস্ক্রিন',
    nameEn: 'Film Shooting Set, Props & Greenscreen',
    iconName: 'Film',
    defaultImage: '/assets/images/rent_greenscreen_drama_studio_1796073017.jpg',
    customFields: ['StudioSize', 'Soundproof'],
    pricingMethods: ['hourly', 'daily'],
    subcategories: [
      { slug: 'greenscreen-studio', nameBn: 'গ্রিনস্ক্রিন ও শুটিং স্টুডিও', nameEn: 'Greenscreen Shooting Studio' }
    ]
  },
  {
    id: 'building_special_parts',
    slug: 'building_special_parts',
    nameBn: 'ধ. ছাদ, পুকুর, গেট ও ভবনের বিশেষ অংশ',
    nameEn: 'Rooftop, Pond & Special Building Parts',
    iconName: 'Building',
    defaultImage: '/assets/images/rooftop_pool_fishpond_rent_1794989945001.jpg',
    customFields: ['AreaSqFt', 'AccessTime'],
    pricingMethods: ['hourly', 'daily', 'monthly'],
    subcategories: [
      { slug: 'rooftop-event', nameBn: 'ছাদ, পুল ও মাছের পুকুর ভাড়া', nameEn: 'Rooftop, Pool & Pond' }
    ]
  },
  {
    id: 'clothing_jewelry_bridal',
    slug: 'clothing_jewelry_bridal',
    nameBn: 'ন. বিয়ের লেহেঙ্গা, শেরওয়ানি ও গহনা ভাড়া',
    nameEn: 'Bridal Lehenga, Sherwani & Jewelry',
    iconName: 'Crown',
    defaultImage: '/assets/images/bridal_lehenga_sherwani_suit_1794989943220.jpg',
    customFields: ['Size', 'DryCleaned'],
    pricingMethods: ['event', 'daily'],
    subcategories: [
      { slug: 'bridal-outfit', nameBn: 'ব্রাইডাল লেহেঙ্গা ও শেরওয়ানি', nameEn: 'Bridal Lehenga & Sherwani' }
    ]
  },
  {
    id: 'furniture_interior_decor',
    slug: 'furniture_interior_decor',
    nameBn: 'প. পার্সিয়ান কার্পেট, দিওয়ান ও ইভেন্ট ফার্নিচার',
    nameEn: 'Carpets, Divan & Event Furniture',
    iconName: 'Sofa',
    defaultImage: '/assets/images/rent_persian_carpet_divan_1796073016.jpg',
    customFields: ['Dimensions', 'Quantity'],
    pricingMethods: ['event', 'daily', 'monthly'],
    subcategories: [
      { slug: 'carpet-divan', nameBn: 'পার্সিয়ান কার্পেট ও রাজকীয় দিওয়ান', nameEn: 'Persian Carpet & Divan' }
    ]
  },
  {
    id: 'catering_kitchen_utensils',
    slug: 'catering_kitchen_utensils',
    nameBn: 'ফ. ক্যাটারিং হাঁড়ি-পাতিল, চ্যাফিং ডিশ ও ক্রোকারিজ',
    nameEn: 'Catering Chafing Dish & Utensils',
    iconName: 'Utensils',
    defaultImage: '/assets/images/rent_catering_buffet_pots_1796073018.jpg',
    customFields: ['GuestCapacity', 'Material'],
    pricingMethods: ['event', 'daily'],
    subcategories: [
      { slug: 'buffet-crockery', nameBn: 'বাফেট চ্যাফিং ডিশ ও বড় হাঁড়ি', nameEn: 'Buffet Chafing Dishes & Pots' }
    ]
  },
  {
    id: 'other_legal_rentals',
    slug: 'other_legal_rentals',
    nameBn: 'ব. অন্যান্য বৈধ রেন্টাল ও কাস্টম আইটেম',
    nameEn: 'Other Legal Rentals & Custom Items',
    iconName: 'Package',
    defaultImage: '/assets/images/ceramic_flower_pots_gate_1794989919073.jpg',
    customFields: ['UsageTerms'],
    pricingMethods: ['daily', 'monthly', 'custom'],
    subcategories: [
      { slug: 'general-rental', nameBn: 'অন্যান্য আইটেম ও শর্ত', nameEn: 'Other Rental Items' }
    ]
  }
];

export const LOST_FOUND_CATEGORIES: {
  id: LostFoundCategory;
  code: string;
  nameBn: string;
  nameEn: string;
  defaultImage: string;
  subcategories: MasterSubcategory[];
}[] = [
  {
    id: 'documents',
    code: 'A',
    nameBn: 'দলিল, এনআইডি, পাসপোর্ট ও সনদ',
    nameEn: 'Documents, NID, Passport & Certificates',
    defaultImage: '/assets/images/bangladesh_green_passport_1794989945891.jpg',
    subcategories: [
      { slug: 'nid', nameBn: 'জাতীয় পরিচয়পত্র (NID)', nameEn: 'National ID Card' },
      { slug: 'passport', nameBn: 'পাসপোর্ট / ভিসা', nameEn: 'Passport / Visa' },
      { slug: 'certificates', nameBn: 'শিক্ষাগত সনদ ও মার্কশিট', nameEn: 'Academic Certificates' },
      { slug: 'land-deed', nameBn: 'জমির দলিল ও ফাইল', nameEn: 'Land Deeds & Files' },
      { slug: 'driving-license', nameBn: 'ড্রাইভিং লাইসেন্স ও BRTA কার্ড', nameEn: 'Driving License' }
    ]
  },
  {
    id: 'valuables',
    code: 'B',
    nameBn: 'মানিব্যাগ, স্বর্ণালঙ্কার ও ব্যাংক কার্ড',
    nameEn: 'Wallets, Jewelry & Bank Cards',
    defaultImage: '/assets/images/black_wallet_bank_cards_1794989946142.jpg',
    subcategories: [
      { slug: 'wallet', nameBn: 'মানিব্যাগ ও কার্ড হোল্ডার', nameEn: 'Wallet & Cards' },
      { slug: 'jewelry', nameBn: 'স্বর্ণালঙ্কার ও ঘড়ি', nameEn: 'Jewelry & Watches' }
    ]
  },
  {
    id: 'electronics',
    code: 'C',
    nameBn: 'মোবাইল, ল্যাপটপ, ট্যাব ও ব্যাগ',
    nameEn: 'Phones, Laptops, Tablets & Bags',
    defaultImage: '/assets/images/lost_navy_android_phone_1794989950207.jpg',
    subcategories: [
      { slug: 'smartphone', nameBn: 'স্মার্টফোন ও ট্যাবলেট', nameEn: 'Smartphone & Tablet' },
      { slug: 'laptop-bag', nameBn: 'ল্যাপটপ ও ক্যামেরা ব্যাগ', nameEn: 'Laptop & Camera Bag' }
    ]
  },
  {
    id: 'vehicles',
    code: 'D',
    nameBn: 'বাইক, সাইকেল ও গাড়ির চাবি',
    nameEn: 'Bikes, Bicycles & Vehicle Keys',
    defaultImage: '/assets/images/motorcycle_key_black_ring_1794989949015.jpg',
    subcategories: [
      { slug: 'keys', nameBn: 'গাড়ি ও মোটরসাইকেলের চাবি', nameEn: 'Car & Bike Keys' },
      { slug: 'bicycle', nameBn: 'বাইসাইকেল ও বাইক', nameEn: 'Bicycle & Motorcycle' }
    ]
  },
  {
    id: 'pets',
    code: 'E',
    nameBn: 'পোষা প্রাণী ও পাখি',
    nameEn: 'Pets & Birds',
    defaultImage: '/assets/images/white_persian_cat_collar_1794989947758.jpg',
    subcategories: [
      { slug: 'cat-dog', nameBn: 'বিড়াল ও পোষা প্রাণী', nameEn: 'Cats & Dogs' },
      { slug: 'pet-bird', nameBn: 'টিয়া, ময়না ও পোষা পাখি', nameEn: 'Parrots & Birds' }
    ]
  },
  {
    id: 'personal',
    code: 'F',
    nameBn: 'চশমা, বই, ব্যক্তিগত সামগ্রী ও নিখোঁজ সংবাদ',
    nameEn: 'Personal Items, Books & Missing Notices',
    defaultImage: '/assets/images/lf_eyeglass_case_books_1796073021.jpg',
    subcategories: [
      { slug: 'personal-bag', nameBn: 'চশমা, বই ও ব্যাগ', nameEn: 'Eyeglasses, Books & Bags' },
      { slug: 'missing-person', nameBn: 'নিখোঁজ ব্যক্তি / বয়স্ক সংবাদ', nameEn: 'Missing Person Notice' }
    ]
  },
  {
    id: 'other',
    code: 'G',
    nameBn: 'অন্যান্য হারানো ও প্রাপ্তি',
    nameEn: 'Other Lost & Found',
    defaultImage: '/assets/images/nid_card_holder_notice_1794989944613.jpg',
    subcategories: [
      { slug: 'other-items', nameBn: 'অন্যান্য সামগ্রী', nameEn: 'Other Items' }
    ]
  }
];

export function buildInitialDynamicCategories(): DynamicCategory[] {
  const result: DynamicCategory[] = [];
  let sortIdx = 1;

  NEW_PRODUCT_CATEGORIES.forEach(cat => {
    result.push({
      id: `cat_${cat.id}`,
      slug: cat.slug,
      parentSlug: null,
      listingType: 'NEW_PRODUCT',
      nameBn: cat.nameBn,
      nameEn: cat.nameEn,
      iconName: cat.iconName,
      imageUrl: cat.defaultImage,
      sortOrder: sortIdx++,
      isActive: true,
      customFields: cat.customFields,
      pricingMethods: ['fixed', 'negotiable'],
      subcategories: cat.subcategories,
      seoTitle: `${cat.nameBn} — এতটুকু (Etotuku)`,
      seoDescription: `${cat.nameEn} on Etotuku Marketplace Bangladesh`
    });
  });

  USED_PRODUCT_CATEGORIES.forEach(cat => {
    result.push({
      id: `cat_${cat.id}`,
      slug: cat.slug,
      parentSlug: null,
      listingType: 'USED_PRODUCT',
      nameBn: cat.nameBn,
      nameEn: cat.nameEn,
      iconName: cat.iconName,
      imageUrl: cat.defaultImage,
      sortOrder: sortIdx++,
      isActive: true,
      customFields: cat.customFields,
      pricingMethods: ['fixed', 'negotiable'],
      subcategories: cat.subcategories,
      seoTitle: `${cat.nameBn} — এতটুকু (Etotuku)`,
      seoDescription: `${cat.nameEn} on Etotuku Marketplace Bangladesh`
    });
  });

  MASTER_RENTAL_CATEGORIES.forEach(cat => {
    result.push({
      id: `cat_${cat.id}`,
      slug: cat.slug,
      parentSlug: null,
      listingType: 'RENTAL',
      nameBn: cat.nameBn,
      nameEn: cat.nameEn,
      iconName: cat.iconName,
      imageUrl: cat.defaultImage,
      sortOrder: sortIdx++,
      isActive: true,
      customFields: cat.customFields,
      pricingMethods: cat.pricingMethods || ['monthly', 'daily'],
      subcategories: cat.subcategories,
      seoTitle: `${cat.nameBn} — এতটুকু (Etotuku)`,
      seoDescription: `${cat.nameEn} Rentals on Etotuku`
    });
  });

  LOST_FOUND_CATEGORIES.forEach(cat => {
    result.push({
      id: `cat_lf_${cat.id}`,
      slug: `lf-${cat.id}`,
      parentSlug: null,
      listingType: 'LOST_FOUND',
      nameBn: cat.nameBn,
      nameEn: cat.nameEn,
      iconName: 'SearchCheck',
      imageUrl: cat.defaultImage,
      sortOrder: sortIdx++,
      isActive: true,
      customFields: ['AreaLandmark', 'IncidentDate'],
      pricingMethods: ['free'],
      subcategories: cat.subcategories,
      seoTitle: `${cat.nameBn} — এতটুকু হারানো ও প্রাপ্তি`,
      seoDescription: `${cat.nameEn} Community Notice on Etotuku`
    });
  });

  return result;
}
