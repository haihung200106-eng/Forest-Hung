// Seed catalog of food categories and foods (BR-006, BR-007).
//
// Descriptions describe what the dish is. They make no claims about origin or
// local specialty status (BR-048); add those only with a source.
//
// `match` is used once at import time to create UNVERIFIED restaurant-food
// links from OpenStreetMap names and tags (BR-062). Keywords are matched as
// whole phrases with diacritics, so "phở" does not match "phố".

export type SeedCategory = { slug: string; name: string; emoji: string };

export type SeedFood = {
  name: string;
  category: string;
  description: string;
  match?: {
    keywords?: string[];
    exclude?: string[];
    cuisines?: string[];
    amenities?: string[];
  };
};

export const CATEGORIES: SeedCategory[] = [
  { slug: "noodles-soups", name: "Noodles & soups", emoji: "🍜" },
  { slug: "rice", name: "Rice dishes", emoji: "🍚" },
  { slug: "banh-mi", name: "Bánh mì & bread", emoji: "🥖" },
  { slug: "street-snacks", name: "Rolls & snacks", emoji: "🥟" },
  { slug: "hotpot-grill", name: "Hot pot & grill", emoji: "🍲" },
  { slug: "desserts", name: "Desserts & sweets", emoji: "🍧" },
  { slug: "drinks", name: "Coffee & drinks", emoji: "☕" },
  { slug: "international", name: "International", emoji: "🍕" },
];

export const FOODS: SeedFood[] = [
  // Noodles & soups
  { name: "Phở bò", category: "noodles-soups", description: "Flat rice noodle soup with beef, served in a clear broth with herbs.", match: { keywords: ["phở", "phở bò"], exclude: ["phở cuốn", "phở gà", "phở xào", "phở chiên"], cuisines: ["pho"] } },
  { name: "Phở gà", category: "noodles-soups", description: "Flat rice noodle soup with chicken in a clear broth.", match: { keywords: ["phở gà"] } },
  { name: "Bún chả", category: "noodles-soups", description: "Grilled pork with rice vermicelli, herbs and a sweet-sour dipping sauce.", match: { keywords: ["bún chả"] } },
  { name: "Bún bò Huế", category: "noodles-soups", description: "Thick rice noodle soup with beef and pork in a spicy lemongrass broth.", match: { keywords: ["bún bò", "bún bò huế"] } },
  { name: "Bún riêu", category: "noodles-soups", description: "Rice vermicelli soup with a crab and tomato broth.", match: { keywords: ["bún riêu"] } },
  { name: "Bún đậu mắm tôm", category: "noodles-soups", description: "Rice vermicelli with fried tofu and herbs, served with fermented shrimp paste.", match: { keywords: ["bún đậu"] } },
  { name: "Bún thang", category: "noodles-soups", description: "Rice vermicelli soup topped with shredded chicken, egg and pork sausage.", match: { keywords: ["bún thang"] } },
  { name: "Miến lươn", category: "noodles-soups", description: "Glass noodles with eel, served as a soup or dry.", match: { keywords: ["miến lươn", "miến"] } },
  { name: "Mì vằn thắn", category: "noodles-soups", description: "Egg noodles with wontons in broth.", match: { keywords: ["vằn thắn", "hoành thánh", "wonton"] } },
  { name: "Cháo", category: "noodles-soups", description: "Rice porridge, often with chicken, pork or fish.", match: { keywords: ["cháo"] } },
  { name: "Ramen", category: "noodles-soups", description: "Japanese wheat noodle soup.", match: { keywords: ["ramen"], cuisines: ["ramen"] } },

  // Rice
  { name: "Cơm tấm", category: "rice", description: "Broken rice with grilled pork and side dishes.", match: { keywords: ["cơm tấm"] } },
  { name: "Cơm rang", category: "rice", description: "Fried rice, often with beef, egg or vegetables.", match: { keywords: ["cơm rang", "cơm chiên", "fried rice"] } },
  { name: "Xôi", category: "rice", description: "Sticky rice with savory or sweet toppings.", match: { keywords: ["xôi"] } },
  { name: "Cơm bình dân", category: "rice", description: "Everyday rice meal with a choice of several dishes.", match: { keywords: ["cơm bình dân", "cơm văn phòng"] } },

  // Bánh mì
  { name: "Bánh mì", category: "banh-mi", description: "Baguette sandwich with fillings such as pâté, meat, pickles and herbs.", match: { keywords: ["bánh mì", "banh mi"] } },

  // Rolls & snacks
  { name: "Nem rán", category: "street-snacks", description: "Fried spring rolls with pork, mushroom and glass noodles.", match: { keywords: ["nem rán", "chả giò", "nem"] , exclude: ["nem chua"] } },
  { name: "Bánh cuốn", category: "street-snacks", description: "Steamed rice rolls filled with pork and wood ear mushroom.", match: { keywords: ["bánh cuốn"] } },
  { name: "Bánh xèo", category: "street-snacks", description: "Crispy rice pancake filled with pork, shrimp and bean sprouts.", match: { keywords: ["bánh xèo"] } },
  { name: "Phở cuốn", category: "street-snacks", description: "Fresh rice noodle sheets rolled around beef and herbs.", match: { keywords: ["phở cuốn"] } },
  { name: "Gỏi cuốn", category: "street-snacks", description: "Fresh rice paper rolls with shrimp, pork, vermicelli and herbs.", match: { keywords: ["gỏi cuốn"] } },
  { name: "Bánh tôm", category: "street-snacks", description: "Fried shrimp and sweet potato fritters.", match: { keywords: ["bánh tôm"] } },
  { name: "Nem chua rán", category: "street-snacks", description: "Fried fermented pork rolls.", match: { keywords: ["nem chua"] } },

  // Hot pot & grill
  { name: "Lẩu", category: "hotpot-grill", description: "Hot pot: a simmering broth for cooking meat, seafood and vegetables at the table.", match: { keywords: ["lẩu", "hotpot", "hot pot"] } },
  { name: "Chả cá", category: "hotpot-grill", description: "Turmeric fish pan-fried with dill, served with vermicelli and peanuts.", match: { keywords: ["chả cá"] } },
  { name: "Thịt nướng", category: "hotpot-grill", description: "Grilled meat, often cooked at the table.", match: { keywords: ["nướng", "bbq", "barbecue"], cuisines: ["barbecue", "bbq"] } },
  { name: "Ốc", category: "hotpot-grill", description: "Snails and shellfish, boiled, steamed or stir-fried.", match: { keywords: ["ốc"] } },
  { name: "Hải sản", category: "hotpot-grill", description: "Seafood dishes such as shrimp, crab, clams and fish.", match: { keywords: ["hải sản", "seafood"], cuisines: ["seafood"] } },

  // Desserts
  { name: "Chè", category: "desserts", description: "Sweet dessert soup or pudding with beans, jelly or fruit.", match: { keywords: ["chè"] } },
  { name: "Kem", category: "desserts", description: "Ice cream.", match: { keywords: ["kem", "ice cream", "gelato"], cuisines: ["ice_cream"], amenities: ["ice_cream"] } },
  { name: "Sữa chua", category: "desserts", description: "Yogurt, sometimes served with fruit or sticky rice.", match: { keywords: ["sữa chua", "yogurt", "yoghurt"] } },

  // Drinks
  { name: "Cà phê", category: "drinks", description: "Vietnamese coffee, served black or with condensed milk, hot or iced.", match: { keywords: ["cà phê", "cafe", "café", "coffee"], cuisines: ["coffee_shop"], amenities: ["cafe"] } },
  { name: "Cà phê trứng", category: "drinks", description: "Coffee topped with whipped egg yolk and sugar.", match: { keywords: ["cà phê trứng", "egg coffee"] } },
  { name: "Trà chanh", category: "drinks", description: "Iced tea with lime.", match: { keywords: ["trà chanh"] } },
  { name: "Trà sữa", category: "drinks", description: "Milk tea, often with tapioca pearls.", match: { keywords: ["trà sữa", "milk tea", "bubble tea"], cuisines: ["bubble_tea"] } },
  { name: "Bia hơi", category: "drinks", description: "Fresh draft beer.", match: { keywords: ["bia hơi"] } },

  // International
  { name: "Pizza", category: "international", description: "Baked flatbread with tomato, cheese and toppings.", match: { keywords: ["pizza", "pizzeria"], cuisines: ["pizza"] } },
  { name: "Burger", category: "international", description: "Grilled patty in a bun.", match: { keywords: ["burger"], cuisines: ["burger"] } },
  { name: "Sushi", category: "international", description: "Vinegared rice with raw fish or other toppings.", match: { keywords: ["sushi"], cuisines: ["sushi"] } },
  { name: "Gà rán", category: "international", description: "Fried chicken.", match: { keywords: ["gà rán", "fried chicken"], cuisines: ["chicken", "fried_chicken"] } },
];
