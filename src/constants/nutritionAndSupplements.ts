/**
 * Indian Nutrition and Evidence-Based Supplement Library
 *
 * Medically validated nutritional database for Indian vegetarian and non-vegetarian
 * diets (benchmarked against ICMR-NIN IFCT 2017 & USDA FoodData Central) alongside
 * a rigorous sports science supplement registry based on NIH Office of Dietary
 * Supplements (ODS) and International Society of Sports Nutrition (ISSN) guidelines.
 */

// -----------------------------------------------------------------------------
// NUTRITION TYPES & DATABASE
// -----------------------------------------------------------------------------

export type DietaryCategory = 'Vegetarian' | 'Non-Vegetarian' | 'Vegan' | 'Eggetarian';
export type GlycemicIndexTier = 'Low' | 'Medium' | 'High';

export interface FoodItem {
  id: string;
  name: string;
  hindiName?: string;
  dietaryCategory: DietaryCategory;
  caloriesPer100g: number;
  proteinGrams: number;
  carbsGrams: number;
  fatsGrams: number;
  fiberGrams: number;
  sugarGrams?: number;
  sodiumMg?: number;
  potassiumMg?: number;
  calciumMg?: number;
  ironMg?: number;
  micronutrientHighlights: string[];
  servingNotes: string;
  glycemicIndexTier: GlycemicIndexTier;
  culinaryTips: string;
}

export const INDIAN_NUTRITION_DATABASE: FoodItem[] = [
  // --- Non-Vegetarian / Eggetarian Protein Sources ---
  {
    id: 'whole_egg',
    name: 'Whole Hen Egg (Boiled / Raw)',
    hindiName: 'Ubla Anda',
    dietaryCategory: 'Eggetarian',
    caloriesPer100g: 143,
    proteinGrams: 12.6,
    carbsGrams: 0.7,
    fatsGrams: 9.5,
    fiberGrams: 0.0,
    sugarGrams: 0.4,
    sodiumMg: 124,
    potassiumMg: 126,
    calciumMg: 50,
    ironMg: 1.2,
    micronutrientHighlights: ['Choline', 'Lutein & Zeaxanthin', 'Vitamin B12', 'Vitamin D', 'Selenium'],
    servingNotes: '1 standard large egg is approx. 50g (72 kcal, 6.3g protein, 4.8g fat).',
    glycemicIndexTier: 'Low',
    culinaryTips:
      'Boil, poach, or scramble with minimal oil. The yolk contains nearly 100% of the fat-soluble vitamins and choline.',
  },
  {
    id: 'egg_white',
    name: 'Hen Egg White (Liquid / Cooked)',
    hindiName: 'Ande Ki Safedi',
    dietaryCategory: 'Eggetarian',
    caloriesPer100g: 52,
    proteinGrams: 10.9,
    carbsGrams: 0.7,
    fatsGrams: 0.2,
    fiberGrams: 0.0,
    sugarGrams: 0.7,
    sodiumMg: 166,
    potassiumMg: 163,
    calciumMg: 7,
    ironMg: 0.1,
    micronutrientHighlights: ['Albumin Protein', 'Riboflavin (Vitamin B2)', 'Potassium'],
    servingNotes: '1 large egg white is approx. 33g (17 kcal, 3.6g protein, 0.05g fat).',
    glycemicIndexTier: 'Low',
    culinaryTips:
      'Ideal for calorie-restricted phases to boost dietary protein volume without adding lipid calories.',
  },
  {
    id: 'chicken_breast',
    name: 'Chicken Breast (Skinless, Boneless, Raw)',
    hindiName: 'Murgi Ka Seena',
    dietaryCategory: 'Non-Vegetarian',
    caloriesPer100g: 120,
    proteinGrams: 22.5,
    carbsGrams: 0.0,
    fatsGrams: 2.6,
    fiberGrams: 0.0,
    sugarGrams: 0.0,
    sodiumMg: 65,
    potassiumMg: 256,
    calciumMg: 11,
    ironMg: 0.7,
    micronutrientHighlights: ['Niacin (B3)', 'Vitamin B6', 'Phosphorus', 'Selenium'],
    servingNotes:
      'Raw weight shrinks by approx. 20-25% during cooking (100g cooked breast yield ~31g protein, ~165 kcal).',
    glycemicIndexTier: 'Low',
    culinaryTips:
      'Marinate in hung curd, lemon juice, turmeric, and Indian spices for tender, low-oil pan-searing or air-frying.',
  },
  {
    id: 'fish_rohu',
    name: 'Rohu Freshwater Fish (Raw Fillet)',
    hindiName: 'Rohu Machli',
    dietaryCategory: 'Non-Vegetarian',
    caloriesPer100g: 97,
    proteinGrams: 16.6,
    carbsGrams: 4.4,
    fatsGrams: 1.3,
    fiberGrams: 0.0,
    sodiumMg: 60,
    potassiumMg: 280,
    calciumMg: 110,
    ironMg: 1.0,
    micronutrientHighlights: ['Phosphorus', 'Selenium', 'Calcium', 'Easily Digestible Peptides'],
    servingNotes: 'Widely consumed major carp in eastern and northern India.',
    glycemicIndexTier: 'Low',
    culinaryTips:
      'Prepare in a light mustard or tomato-based curry (Machher Jhol) rather than deep-frying in refined seed oils.',
  },
  {
    id: 'fish_pomfret',
    name: 'White Pomfret Marine Fish (Raw Fillet)',
    hindiName: 'Paplet Machli',
    dietaryCategory: 'Non-Vegetarian',
    caloriesPer100g: 102,
    proteinGrams: 17.5,
    carbsGrams: 0.0,
    fatsGrams: 3.5,
    fiberGrams: 0.0,
    sodiumMg: 75,
    potassiumMg: 310,
    calciumMg: 35,
    ironMg: 0.8,
    micronutrientHighlights: ['Marine Omega-3 EPA/DHA', 'Vitamin D', 'Vitamin B12', 'Iodine'],
    servingNotes: 'Delicate marine fish popular in western coastal Indian cuisine.',
    glycemicIndexTier: 'Low',
    culinaryTips:
      'Tawa-fry with minimal coconut or mustard oil with ginger-garlic paste and chili powder.',
  },

  // --- Dairy & Cultured Proteins ---
  {
    id: 'cows_milk_toned',
    name: 'Toned Cow Milk (3.0% Fat)',
    hindiName: 'Gai Ka Toned Doodh',
    dietaryCategory: 'Vegetarian',
    caloriesPer100g: 58,
    proteinGrams: 3.1,
    carbsGrams: 4.8,
    fatsGrams: 3.0,
    fiberGrams: 0.0,
    sugarGrams: 4.8,
    sodiumMg: 50,
    potassiumMg: 140,
    calciumMg: 120,
    ironMg: 0.1,
    micronutrientHighlights: ['Calcium', 'Riboflavin (B2)', 'Phosphorus', 'Bioavailable Potassium'],
    servingNotes: '1 standard Indian glass is 250 ml (approx. 145 kcal, 7.8g protein, 7.5g fat).',
    glycemicIndexTier: 'Low',
    culinaryTips:
      'Consume warm with a pinch of turmeric and black pepper (haldi doodh) or blend with whey protein.',
  },
  {
    id: 'paneer_standard',
    name: 'Paneer (Traditional Indian Cottage Cheese)',
    hindiName: 'Taza Paneer',
    dietaryCategory: 'Vegetarian',
    caloriesPer100g: 295,
    proteinGrams: 18.3,
    carbsGrams: 3.4,
    fatsGrams: 22.5,
    fiberGrams: 0.0,
    sugarGrams: 2.5,
    sodiumMg: 22,
    potassiumMg: 85,
    calciumMg: 480,
    ironMg: 0.3,
    micronutrientHighlights: ['Calcium', 'Phosphorus', 'Casein Protein', 'Conjugated Linoleic Acid (CLA)'],
    servingNotes: 'Dense source of slow-digesting micellar casein and dairy lipids.',
    glycemicIndexTier: 'Low',
    culinaryTips:
      'Saute lightly with bell peppers and onions (Paneer Bhurji / Tikka); avoid deep-frying in oil.',
  },
  {
    id: 'paneer_low_fat',
    name: 'Low-Fat Skimmed Milk Paneer',
    hindiName: 'Low-Fat Paneer',
    dietaryCategory: 'Vegetarian',
    caloriesPer100g: 165,
    proteinGrams: 28.0,
    carbsGrams: 4.5,
    fatsGrams: 3.5,
    fiberGrams: 0.0,
    sugarGrams: 3.0,
    sodiumMg: 35,
    potassiumMg: 110,
    calciumMg: 560,
    ironMg: 0.4,
    micronutrientHighlights: ['High Protein Density', 'Exceptional Calcium', 'Low Saturated Fat'],
    servingNotes: 'Made from double-toned or skimmed milk coagulated with lemon juice or vinegar.',
    glycemicIndexTier: 'Low',
    culinaryTips:
      'Soak raw blocks in warm salted water for 10 minutes to maintain tender texture before cooking.',
  },
  {
    id: 'indian_curd_dahi',
    name: 'Plain Indian Curd / Dahi (Whole Milk)',
    hindiName: 'Ghar Ka Dahi',
    dietaryCategory: 'Vegetarian',
    caloriesPer100g: 61,
    proteinGrams: 3.5,
    carbsGrams: 4.7,
    fatsGrams: 3.3,
    fiberGrams: 0.0,
    sugarGrams: 4.7,
    sodiumMg: 46,
    potassiumMg: 155,
    calciumMg: 149,
    ironMg: 0.1,
    micronutrientHighlights: ['Live Probiotic Cultures', 'Lactic Acid', 'Calcium', 'Phosphorus'],
    servingNotes: 'Standard 1 katori serving is approx. 150g (92 kcal, 5.2g protein, 5g fat).',
    glycemicIndexTier: 'Low',
    culinaryTips:
      'Consume as raita with grated cucumber, roasted cumin (jeera), and black salt (kala namak).',
  },
  {
    id: 'greek_yoghurt_plain',
    name: 'Greek Yoghurt (Plain, Strained, Low-Fat)',
    hindiName: 'Strained Dahi',
    dietaryCategory: 'Vegetarian',
    caloriesPer100g: 73,
    proteinGrams: 10.0,
    carbsGrams: 3.6,
    fatsGrams: 1.9,
    fiberGrams: 0.0,
    sugarGrams: 3.6,
    sodiumMg: 36,
    potassiumMg: 141,
    calciumMg: 110,
    ironMg: 0.1,
    micronutrientHighlights: ['High Protein to Carb Ratio', 'Probiotics', 'Zinc'],
    servingNotes: 'Strained whey creates double the protein concentration of unstrained curd.',
    glycemicIndexTier: 'Low',
    culinaryTips:
      'Top with berries, soaked chia seeds, or mix with a scoop of protein powder for a high-protein pudding.',
  },

  // --- Vegetarian / Vegan Legumes & Plant Proteins ---
  {
    id: 'moong_dal_dry',
    name: 'Yellow Moong Dal (Split Green Gram, Raw)',
    hindiName: 'Peeli Moong Dal',
    dietaryCategory: 'Vegan',
    caloriesPer100g: 347,
    proteinGrams: 24.5,
    carbsGrams: 59.9,
    fatsGrams: 1.2,
    fiberGrams: 16.3,
    sugarGrams: 2.0,
    sodiumMg: 15,
    potassiumMg: 1246,
    calciumMg: 75,
    ironMg: 3.9,
    micronutrientHighlights: ['Folate (B9)', 'Potassium', 'Magnesium', 'Low Flatulence Oligosaccharides'],
    servingNotes:
      'Raw weight triples upon boiling with water (100g cooked dal without tadka is approx. 110 kcal, 7g protein).',
    glycemicIndexTier: 'Low',
    culinaryTips:
      'The most easily digestible Indian lentil; ideal for khichdi, cheela (savory lentil crepes), or light soup.',
  },
  {
    id: 'toor_dal_dry',
    name: 'Toor / Arhar Dal (Split Pigeon Pea, Raw)',
    hindiName: 'Toor Dal / Arhar Dal',
    dietaryCategory: 'Vegan',
    caloriesPer100g: 343,
    proteinGrams: 22.3,
    carbsGrams: 62.8,
    fatsGrams: 1.7,
    fiberGrams: 15.0,
    sugarGrams: 3.0,
    sodiumMg: 17,
    potassiumMg: 1392,
    calciumMg: 73,
    ironMg: 2.7,
    micronutrientHighlights: ['Folate', 'Iron', 'Potassium', 'Soluble Fiber'],
    servingNotes: 'Core staple for Indian Sambhar and everyday Dal Tadka.',
    glycemicIndexTier: 'Low',
    culinaryTips:
      'Soak for 30 minutes before pressure cooking; temper with hing (asafetida) and jeera (cumin) to enhance digestion.',
  },
  {
    id: 'kala_chana_dry',
    name: 'Kala Chana (Desi Bengal Gram / Brown Chickpeas, Raw)',
    hindiName: 'Kala Chana',
    dietaryCategory: 'Vegan',
    caloriesPer100g: 360,
    proteinGrams: 20.1,
    carbsGrams: 61.0,
    fatsGrams: 5.3,
    fiberGrams: 17.4,
    sugarGrams: 2.5,
    sodiumMg: 24,
    potassiumMg: 875,
    calciumMg: 105,
    ironMg: 4.6,
    micronutrientHighlights: ['High Iron', 'Resistant Starch', 'Sustained Satiety Fiber', 'Manganese'],
    servingNotes: 'Has a thicker seed coat and lower glycemic index than white chickpeas.',
    glycemicIndexTier: 'Low',
    culinaryTips:
      'Sprout over 48 hours to significantly increase bioavailability of vitamin C and decrease phytic acid.',
  },
  {
    id: 'rajma_dry',
    name: 'Rajma (Red Kidney Beans, Raw)',
    hindiName: 'Lal Rajma',
    dietaryCategory: 'Vegan',
    caloriesPer100g: 333,
    proteinGrams: 24.0,
    carbsGrams: 60.0,
    fatsGrams: 0.8,
    fiberGrams: 24.9,
    sugarGrams: 2.2,
    sodiumMg: 24,
    potassiumMg: 1406,
    calciumMg: 143,
    ironMg: 8.2,
    micronutrientHighlights: ['Exceptional Dietary Fiber', 'Iron', 'Molybdenum', 'Potassium'],
    servingNotes:
      'Must be thoroughly boiled to neutralize phytohemagglutinin (lectin). Cooked 100g yields ~127 kcal, 8.7g protein.',
    glycemicIndexTier: 'Low',
    culinaryTips:
      'Pair with steamed rice to create a complete complementary amino acid profile (lysine + methionine).',
  },
  {
    id: 'soya_chunks',
    name: 'Soya Chunks (Defatted Soy Flour TVP, Dry)',
    hindiName: 'Soya Badi',
    dietaryCategory: 'Vegan',
    caloriesPer100g: 345,
    proteinGrams: 52.0,
    carbsGrams: 33.0,
    fatsGrams: 0.5,
    fiberGrams: 13.0,
    sugarGrams: 7.0,
    sodiumMg: 20,
    potassiumMg: 1800,
    calciumMg: 350,
    ironMg: 20.0,
    micronutrientHighlights: ['Highest Plant Protein Density', 'Iron', 'Calcium', 'Isoflavones'],
    servingNotes:
      '50g dry soya chunks absorb 150ml water and provide 26g of pure plant protein (PDCAAS score ~0.95-1.0).',
    glycemicIndexTier: 'Low',
    culinaryTips:
      'Boil in salted water for 5 minutes, rinse thoroughly in cold water, squeeze out excess liquid, and cook in curry.',
  },
  {
    id: 'tofu_firm',
    name: 'Tofu (Firm Soy Bean Curd)',
    hindiName: 'Soy Paneer',
    dietaryCategory: 'Vegan',
    caloriesPer100g: 76,
    proteinGrams: 8.1,
    carbsGrams: 1.9,
    fatsGrams: 4.8,
    fiberGrams: 0.3,
    sugarGrams: 0.6,
    sodiumMg: 7,
    potassiumMg: 121,
    calciumMg: 350,
    ironMg: 5.4,
    micronutrientHighlights: ['Calcium-Sulfate Fortified', 'Complete Plant Protein', 'Isoflavones'],
    servingNotes: 'Outstanding vegan substitute for paneer with significantly lower saturated fat.',
    glycemicIndexTier: 'Low',
    culinaryTips:
      'Press out excess liquid with a clean kitchen towel before marinating in tikka spices and air-frying.',
  },

  // --- Grains, Tubers & Carbohydrate Staples ---
  {
    id: 'white_rice_raw',
    name: 'White Basmati / Sona Masoori Rice (Raw)',
    hindiName: 'Safed Chawal',
    dietaryCategory: 'Vegan',
    caloriesPer100g: 350,
    proteinGrams: 6.8,
    carbsGrams: 78.2,
    fatsGrams: 0.6,
    fiberGrams: 1.3,
    sugarGrams: 0.1,
    sodiumMg: 5,
    potassiumMg: 115,
    calciumMg: 10,
    ironMg: 0.8,
    micronutrientHighlights: ['Rapid Glycogen Resynthesis', 'Low FODMAP', 'Easy Gastric Emptying'],
    servingNotes: '100g cooked white rice yields approx. 130 kcal, 2.7g protein, 28g carbs.',
    glycemicIndexTier: 'High',
    culinaryTips:
      'Ideal post-workout carbohydrate source to replenish depleted skeletal muscle glycogen without GI distress.',
  },
  {
    id: 'brown_rice_raw',
    name: 'Brown Rice (Whole Grain, Raw)',
    hindiName: 'Bhura Chawal',
    dietaryCategory: 'Vegan',
    caloriesPer100g: 370,
    proteinGrams: 7.9,
    carbsGrams: 77.2,
    fatsGrams: 2.9,
    fiberGrams: 3.5,
    sugarGrams: 0.7,
    sodiumMg: 7,
    potassiumMg: 223,
    calciumMg: 23,
    ironMg: 1.5,
    micronutrientHighlights: ['Manganese', 'Magnesium', 'Phosphorus', 'B-Vitamins (Thiamine)'],
    servingNotes: 'Cooked 100g brown rice yields approx. 112 kcal, 2.6g protein, 23.5g carbs, 1.8g fiber.',
    glycemicIndexTier: 'Medium',
    culinaryTips:
      'Requires longer soaking (1 hour) and slightly more water when cooking compared to white rice.',
  },
  {
    id: 'roti_chapati_cooked',
    name: 'Whole Wheat Roti / Chapati (Without Ghee/Oil)',
    hindiName: 'Ghehun Ki Roti',
    dietaryCategory: 'Vegan',
    caloriesPer100g: 264,
    proteinGrams: 8.5,
    carbsGrams: 55.0,
    fatsGrams: 1.2,
    fiberGrams: 10.7,
    sugarGrams: 0.4,
    sodiumMg: 120,
    potassiumMg: 350,
    calciumMg: 30,
    ironMg: 3.6,
    micronutrientHighlights: ['Insoluble Fiber (Wheat Bran)', 'Zinc', 'B-Complex Vitamins', 'Complex Carbs'],
    servingNotes: '1 standard home-cooked medium phulka (approx. 35g) is approx. 85-90 kcal, 3g protein, 19g carbs.',
    glycemicIndexTier: 'Medium',
    culinaryTips:
      'Made from whole wheat chakki atta without sifting out the nutrient-dense bran and germ.',
  },
  {
    id: 'rolled_oats',
    name: 'Rolled Whole Oats (Dry)',
    hindiName: 'Jai / Oats',
    dietaryCategory: 'Vegan',
    caloriesPer100g: 389,
    proteinGrams: 16.9,
    carbsGrams: 66.3,
    fatsGrams: 6.9,
    fiberGrams: 10.6,
    sugarGrams: 1.0,
    sodiumMg: 2,
    potassiumMg: 429,
    calciumMg: 54,
    ironMg: 4.7,
    micronutrientHighlights: ['Beta-Glucan Soluble Fiber', 'Avenanthramides (Antioxidants)', 'Magnesium'],
    servingNotes: 'Proven to reduce LDL cholesterol and improve postprandial glucose stability.',
    glycemicIndexTier: 'Low',
    culinaryTips:
      'Cook as savory masala oats with vegetables, or prepare overnight oats soaked in milk/curd with whey protein.',
  },
  {
    id: 'sweet_potato',
    name: 'Sweet Potato (Boiled Skin-on)',
    hindiName: 'Ubla Shakarkandi',
    dietaryCategory: 'Vegan',
    caloriesPer100g: 86,
    proteinGrams: 1.6,
    carbsGrams: 20.1,
    fatsGrams: 0.1,
    fiberGrams: 3.0,
    sugarGrams: 4.2,
    sodiumMg: 55,
    potassiumMg: 337,
    calciumMg: 30,
    ironMg: 0.6,
    micronutrientHighlights: ['Beta-Carotene (Provitamin A)', 'Vitamin C', 'Potassium', 'Manganese'],
    servingNotes: 'Boiling retains more beta-carotene and yields a lower glycemic index than roasting.',
    glycemicIndexTier: 'Low',
    culinaryTips:
      'Chaat style: cube boiled sweet potatoes, add chaat masala, lemon juice, and a pinch of roasted cumin.',
  },

  // --- Fruits ---
  {
    id: 'banana_ripe',
    name: 'Fresh Banana (Cavendish / Robusta)',
    hindiName: 'Kela',
    dietaryCategory: 'Vegan',
    caloriesPer100g: 89,
    proteinGrams: 1.1,
    carbsGrams: 22.8,
    fatsGrams: 0.3,
    fiberGrams: 2.6,
    sugarGrams: 12.2,
    sodiumMg: 1,
    potassiumMg: 358,
    calciumMg: 5,
    ironMg: 0.3,
    micronutrientHighlights: ['Potassium', 'Vitamin B6', 'Vitamin C', 'Prebiotic FOS'],
    servingNotes: '1 medium peeled banana is approx. 110g (98 kcal, 25g carbs).',
    glycemicIndexTier: 'Medium',
    culinaryTips:
      'Ideal pre-workout snack 30 minutes before training to deliver easily absorbed glucose and fructose.',
  },
  {
    id: 'papaya_fresh',
    name: 'Fresh Ripe Papaya',
    hindiName: 'Papeeta',
    dietaryCategory: 'Vegan',
    caloriesPer100g: 43,
    proteinGrams: 0.5,
    carbsGrams: 10.8,
    fatsGrams: 0.3,
    fiberGrams: 1.7,
    sugarGrams: 7.8,
    sodiumMg: 8,
    potassiumMg: 182,
    calciumMg: 20,
    ironMg: 0.3,
    micronutrientHighlights: ['Papain Proteolytic Enzyme', 'Vitamin C (61mg)', 'Lycopene', 'Vitamin A'],
    servingNotes: 'Provides over 70% of daily vitamin C requirements per 100g.',
    glycemicIndexTier: 'Low',
    culinaryTips:
      'Contains papain, which aids protein digestion. Excellent consumed alongside heavy protein meals.',
  },
  {
    id: 'guava_fresh',
    name: 'Fresh Guava (Pink / White)',
    hindiName: 'Amrood',
    dietaryCategory: 'Vegan',
    caloriesPer100g: 68,
    proteinGrams: 2.6,
    carbsGrams: 14.3,
    fatsGrams: 1.0,
    fiberGrams: 5.4,
    sugarGrams: 8.9,
    sodiumMg: 2,
    potassiumMg: 417,
    calciumMg: 18,
    ironMg: 0.3,
    micronutrientHighlights: ['Massive Vitamin C (228mg, 250% DV)', 'High Dietary Fiber', 'Lycopene', 'Potassium'],
    servingNotes: 'Contains roughly 4 times the vitamin C of a fresh orange per 100g.',
    glycemicIndexTier: 'Low',
    culinaryTips:
      'Eat whole with peel and seeds to maximize fiber and polyphenol intake. Sprinkle with black salt.',
  },

  // --- Nuts & Seeds ---
  {
    id: 'almonds_raw',
    name: 'Raw Almonds',
    hindiName: 'Kacha Badam',
    dietaryCategory: 'Vegan',
    caloriesPer100g: 579,
    proteinGrams: 21.2,
    carbsGrams: 21.6,
    fatsGrams: 49.9,
    fiberGrams: 12.5,
    sugarGrams: 4.4,
    sodiumMg: 1,
    potassiumMg: 733,
    calciumMg: 269,
    ironMg: 3.7,
    micronutrientHighlights: ['Alpha-Tocopherol (Vitamin E)', 'Magnesium', 'Monounsaturated Fats', 'Riboflavin'],
    servingNotes: '1 standard serving is 28g / approx. 23 kernels (162 kcal, 6g protein, 14g healthy fat).',
    glycemicIndexTier: 'Low',
    culinaryTips:
      'Soak in water overnight and peel the brown skin to improve zinc and iron bioavailability.',
  },
  {
    id: 'walnuts_raw',
    name: 'Raw Walnuts (Halves)',
    hindiName: 'Akhrot Giri',
    dietaryCategory: 'Vegan',
    caloriesPer100g: 654,
    proteinGrams: 15.2,
    carbsGrams: 13.7,
    fatsGrams: 65.2,
    fiberGrams: 6.7,
    sugarGrams: 2.6,
    sodiumMg: 2,
    potassiumMg: 441,
    calciumMg: 98,
    ironMg: 2.9,
    micronutrientHighlights: ['Plant Alpha-Linolenic Acid (ALA Omega-3: 9g/100g)', 'Ellagitannins', 'Copper'],
    servingNotes: 'The highest plant-based source of ALA omega-3 among common tree nuts.',
    glycemicIndexTier: 'Low',
    culinaryTips:
      'Store in an airtight container in the refrigerator to prevent oxidation of delicate polyunsaturated fatty acids.',
  },
  {
    id: 'chia_seeds',
    name: 'Chia Seeds (Raw)',
    hindiName: 'Sabja / Chia Ke Beej',
    dietaryCategory: 'Vegan',
    caloriesPer100g: 486,
    proteinGrams: 16.5,
    carbsGrams: 42.1,
    fatsGrams: 30.7,
    fiberGrams: 34.4,
    sugarGrams: 0.8,
    sodiumMg: 16,
    potassiumMg: 407,
    calciumMg: 631,
    ironMg: 7.7,
    micronutrientHighlights: ['Outstanding Mucilage Fiber', 'ALA Omega-3 (17.8g/100g)', 'Calcium', 'Phosphorus'],
    servingNotes: '1 tablespoon is approx. 12g (58 kcal, 2g protein, 4g fat, 4.1g fiber).',
    glycemicIndexTier: 'Low',
    culinaryTips:
      'Soak in water or almond milk for 15 minutes until a mucilaginous gel forms; add to smoothies or oatmeal.',
  },
  {
    id: 'flax_seeds',
    name: 'Whole / Ground Flax Seeds',
    hindiName: 'Alsi Ke Beej',
    dietaryCategory: 'Vegan',
    caloriesPer100g: 534,
    proteinGrams: 18.3,
    carbsGrams: 28.9,
    fatsGrams: 42.2,
    fiberGrams: 27.3,
    sugarGrams: 1.6,
    sodiumMg: 30,
    potassiumMg: 813,
    calciumMg: 255,
    ironMg: 5.7,
    micronutrientHighlights: ['Secoisolariciresinol Diglucoside (Lignans)', 'ALA Omega-3 (22.8g/100g)', 'Magnesium'],
    servingNotes: 'Must be consumed freshly ground; whole seeds pass undigested through the human GI tract.',
    glycemicIndexTier: 'Low',
    culinaryTips:
      'Grind in small batches and store in freezer; mix 1 tablespoon into morning dal, atta, or yoghurt.',
  },
  {
    id: 'peanuts_roasted',
    name: 'Roasted Peanuts (Unsalted)',
    hindiName: 'Bhuni Hui Moongfali',
    dietaryCategory: 'Vegan',
    caloriesPer100g: 567,
    proteinGrams: 25.8,
    carbsGrams: 16.1,
    fatsGrams: 49.2,
    fiberGrams: 8.5,
    sugarGrams: 4.7,
    sodiumMg: 18,
    potassiumMg: 705,
    calciumMg: 92,
    ironMg: 4.6,
    micronutrientHighlights: ['Biotin', 'Niacin (B3)', 'Resveratrol', 'Arginine (Nitric Oxide Precursor)'],
    servingNotes: 'Legume with exceptional protein content and cost-effectiveness in the Indian diet.',
    glycemicIndexTier: 'Low',
    culinaryTips:
      'Consume as an afternoon snack or blend 100% roasted peanuts without added palm oil/sugar into peanut butter.',
  },

  // --- Vegetables ---
  {
    id: 'spinach_fresh',
    name: 'Fresh Spinach (Raw Leaves)',
    hindiName: 'Taza Palak',
    dietaryCategory: 'Vegan',
    caloriesPer100g: 23,
    proteinGrams: 2.9,
    carbsGrams: 3.6,
    fatsGrams: 0.4,
    fiberGrams: 2.2,
    sugarGrams: 0.4,
    sodiumMg: 79,
    potassiumMg: 558,
    calciumMg: 99,
    ironMg: 2.7,
    micronutrientHighlights: ['Vitamin K1 (483 mcg)', 'Lutein & Zeaxanthin', 'Folate', 'Dietary Nitrates'],
    servingNotes: 'Cooking dramatically shrinks volume and reduces insoluble oxalate content.',
    glycemicIndexTier: 'Low',
    culinaryTips:
      'Blanch lightly in boiling water for 1 minute before blending into Palak Paneer or dal to preserve green color.',
  },
  {
    id: 'tomatoes_fresh',
    name: 'Fresh Red Tomatoes',
    hindiName: 'Tamatar',
    dietaryCategory: 'Vegan',
    caloriesPer100g: 18,
    proteinGrams: 0.9,
    carbsGrams: 3.9,
    fatsGrams: 0.2,
    fiberGrams: 1.2,
    sugarGrams: 2.6,
    sodiumMg: 5,
    potassiumMg: 237,
    calciumMg: 10,
    ironMg: 0.3,
    micronutrientHighlights: ['Lycopene (Carotenoid)', 'Vitamin C', 'Potassium', 'Naringenin Flavonoid'],
    servingNotes: 'Cooking tomatoes with healthy fats (like mustard or olive oil) increases lycopene bioavailability by over 50%.',
    glycemicIndexTier: 'Low',
    culinaryTips:
      'Forms the foundational Indian gravy base (Tadka) alongside onions, ginger, and garlic.',
  },
];

// -----------------------------------------------------------------------------
// EVIDENCE-BASED SUPPLEMENT LIBRARY (NIH ODS & ISSN STANDARDS)
// -----------------------------------------------------------------------------

export type EvidenceRating =
  | 'Strong Supporting Evidence'
  | 'Limited or Mixed Evidence'
  | 'Insufficient Evidence'
  | 'Not Recommended for Routine Use';

export interface ScientificReference {
  title: string;
  publisher: string;
  url: string;
  year: number;
}

export interface SupplementItem {
  id: string;
  name: string;
  chemicalOrFormDescription: string;
  summary: string;
  evidenceRating: EvidenceRating;
  potentialBenefits: string[];
  commonRisks: string[];
  knownInteractions: string[];
  foodSources: string[];
  professionalAdviceNotes: string;
  reliableReferences: ScientificReference[];
  dailyRecommendedMin: string;
  supplementalUpperLimit: string;
  duplicationCategory: string;
  optimalTiming: string;
  whoNeedsItMost: string;
}

export const EVIDENCE_BASED_SUPPLEMENTS: SupplementItem[] = [
  {
    id: 'creatine_monohydrate',
    name: 'Creatine Monohydrate',
    chemicalOrFormDescription: 'Pure Micronized Creatine Monohydrate (Creapure standard preferred)',
    summary:
      'The single most validated ergogenic sports supplement in peer-reviewed scientific literature. Elevates intramuscular phosphocreatine stores, facilitating rapid adenosine triphosphate (ATP) resynthesis during short-burst, high-intensity anaerobic physical efforts.',
    evidenceRating: 'Strong Supporting Evidence',
    potentialBenefits: [
      'Significant increase in maximal strength (1RM) and repetitive sprint power output (typically 5-15%).',
      'Accelerated intracellular water retention into myocyte cytoplasm, enhancing muscle cell swelling and protein synthesis signaling.',
      'Documented neuroprotective and cognitive support during mental fatigue and acute sleep deprivation.',
      'Enhanced muscle recovery and glycogen resynthesis when co-ingested with carbohydrates.',
    ],
    commonRisks: [
      'Transient weight gain of 1 to 2 kg during initial weeks due to increased intracellular hydration (this is intracellular water, not subcutaneous fat or bloat).',
      'Mild gastrointestinal distress or cramping only if consumed in large single doses (>5g) with insufficient water.',
    ],
    knownInteractions: [
      'Concurrent massive caffeine ingestion (>5mg/kg) may mildly blunt acute ergogenic effects in some individuals, though chronic co-ingestion remains effective.',
      'Avoid combining high doses with nephrotoxic NSAIDs in individuals with pre-existing renal compromise.',
    ],
    foodSources: ['Beef', 'Herring', 'Salmon', 'Pork', 'Virtually absent in vegetarian and plant diets'],
    professionalAdviceNotes:
      'Does not cause hair loss (the single 2009 DHT study was never replicated across 12+ follow-up trials) and does not damage healthy kidneys. It does elevate serum creatinine on routine blood tests due to natural breakdown, which reflects harmless muscle metabolite turnover rather than renal impairment. Inform your physician prior to blood testing or request a cystatin-C test.',
    reliableReferences: [
      {
        title: 'International Society of Sports Nutrition position stand: safety and efficacy of creatine supplementation in exercise, sport, and medicine',
        publisher: 'Journal of the International Society of Sports Nutrition (JISSN)',
        url: 'https://jissn.biomedcentral.com/articles/10.1186/s12970-017-0173-z',
        year: 2017,
      },
      {
        title: 'Common questions and misconceptions about creatine supplementation: what does the scientific evidence really show?',
        publisher: 'JISSN',
        url: 'https://jissn.biomedcentral.com/articles/10.1186/s12970-021-00412-w',
        year: 2021,
      },
    ],
    dailyRecommendedMin: '3 to 5 grams per day (maintenance dose)',
    supplementalUpperLimit: 'No toxic upper limit established; clinical trials up to 30g/day for 5 years demonstrate safety in healthy adults',
    duplicationCategory: 'creatine',
    optimalTiming: 'Daily consistency is paramount; post-workout with a carbohydrate/protein meal offers slightly superior muscle uptake',
    whoNeedsItMost: 'Strength athletes, sprinters, and particularly vegetarians/vegans who have lower baseline muscle creatine stores',
  },
  {
    id: 'whey_protein',
    name: 'Whey Protein (Concentrate / Isolate)',
    chemicalOrFormDescription: 'Cross-Flow Microfiltered Whey Protein Isolate (WPI) or Concentrate (WPC-80)',
    summary:
      'A rapidly digestible, high-biological-value dairy protein fraction containing all nine essential amino acids. Rich in branched-chain amino acids (BCAAs), notably leucine (~2.5-3g per 25g serving), which directly triggers the mTORC1 pathway for Muscle Protein Synthesis (MPS).',
    evidenceRating: 'Strong Supporting Evidence',
    potentialBenefits: [
      'Efficient, convenient fulfillment of optimal daily protein targets (1.6 - 2.2 g/kg body weight).',
      'Maximal stimulation of muscle protein synthesis post-resistance training.',
      'Superior satiety stimulation through elevation of peptide YY (PYY) and glucagon-like peptide-1 (GLP-1).',
      'Preservation of lean muscle tissue during hypocaloric fat-loss phases.',
    ],
    commonRisks: [
      'Gastrointestinal bloating or gas in individuals with severe lactose intolerance (Whey Protein Isolate or Hydrolysate is 99% lactose-free and resolves this issue).',
      'Slight increase in acne breakouts in adolescents susceptible to dairy-induced IGF-1 spikes.',
    ],
    knownInteractions: [
      'May reduce intestinal absorption of oral levodopa and certain fluoroquinolone antibiotics if consumed at the exact same hour.',
    ],
    foodSources: ['Cow Milk', 'Paneer whey liquid', 'Curd whey liquid'],
    professionalAdviceNotes:
      'Whey protein is not a synthetic steroid or pharmaceutical; it is simply powdered dairy food. It does not cause liver or kidney disease in healthy individuals. Total daily protein intake across 24 hours is vastly more important than the narrow "30-minute anabolic window".',
    reliableReferences: [
      {
        title: 'International Society of Sports Nutrition Position Stand: protein and exercise',
        publisher: 'JISSN',
        url: 'https://jissn.biomedcentral.com/articles/10.1186/s12970-017-0177-8',
        year: 2017,
      },
      {
        title: 'A systematic review, meta-analysis and meta-regression of the effect of protein supplementation on resistance training adaptations',
        publisher: 'British Journal of Sports Medicine (BJSM)',
        url: 'https://bjsm.bmj.com/content/52/6/376',
        year: 2018,
      },
    ],
    dailyRecommendedMin: '20 to 40 grams per serving to reach leucine threshold (~3g leucine); total daily target 1.6-2.2g/kg',
    supplementalUpperLimit: 'No clinical upper limit for healthy kidneys; excessive intake beyond 2.5-3.0g/kg provides diminishing anabolic returns',
    duplicationCategory: 'protein',
    optimalTiming: 'Within 1-2 hours pre- or post-workout, or distributed evenly across meals (approx. every 3-4 hours)',
    whoNeedsItMost: 'Individuals unable to hit daily protein targets from whole foods alone, especially Indian vegetarians',
  },
  {
    id: 'vitamin_d3',
    name: 'Vitamin D3 (Cholecalciferol)',
    chemicalOrFormDescription: 'Cholecalciferol (Vitamin D3) oil-based softgels or oral liquid drops',
    summary:
      'A fat-soluble secosteroid hormone critical for intestinal calcium and phosphorus absorption, skeletal mineralization, innate immune defense, and myocyte contraction. Over 75% of the urban Indian population is clinically deficient (<20 ng/mL) due to melanin filtration and limited midday sun exposure.',
    evidenceRating: 'Strong Supporting Evidence',
    potentialBenefits: [
      'Prevention of osteopenia, osteoporosis, and stress fractures through calcium homeostasis.',
      'Optimization of skeletal muscle contractility and neuromuscular power.',
      'Modulation of immune cell expression, reducing frequency and duration of upper respiratory tract infections.',
      'Support for endocrine health and normal testosterone synthesis in deficient men.',
    ],
    commonRisks: [
      'Hypercalcemia, hypercalciuria, and soft tissue calcification only at chronically excessive supraphysiological doses (>10,000-40,000 IU/day for several months).',
    ],
    knownInteractions: [
      'Thiazide diuretics increase hypercalcemia risk.',
      'Corticosteroids decrease vitamin D absorption and accelerate its catabolism.',
      'Orlistat and mineral oil reduce intestinal absorption.',
    ],
    foodSources: ['Egg Yolks', 'Fatty Marine Fish (Salmon, Mackerel)', 'Fortified Milk', 'Sunlight UVB radiation'],
    professionalAdviceNotes:
      'Always test serum 25-hydroxyvitamin D [25(OH)D] via a venous blood draw before beginning therapeutic high-dose protocols. Optimal target range is 30 to 50 ng/mL (75 to 125 nmol/L). Pair with Vitamin K2 (MK-7) to guide calcium deposition into bone matrix rather than vascular arterial walls.',
    reliableReferences: [
      {
        title: 'Dietary Reference Intakes for Calcium and Vitamin D',
        publisher: 'National Academies Press / NIH Office of Dietary Supplements',
        url: 'https://ods.od.nih.gov/factsheets/VitaminD-HealthProfessional/',
        year: 2011,
      },
      {
        title: 'Vitamin D Deficiency in India: An Enduring and Unresolved Epidemic',
        publisher: 'Journal of the Endocrine Society',
        url: 'https://academic.oup.com/jes/article/2/4/327/4955743',
        year: 2018,
      },
    ],
    dailyRecommendedMin: '600 to 2,000 IU/day (15 to 50 mcg/day) for maintenance; 60,000 IU weekly for 8 weeks under clinical prescription for deficiency',
    supplementalUpperLimit: '4,000 IU/day (100 mcg/day) NIH / Food and Nutrition Board Tolerable Upper Intake Level (UL)',
    duplicationCategory: 'vitamin_d',
    optimalTiming: 'Take with the largest meal of the day containing dietary lipids (fats) to maximize micellar absorption',
    whoNeedsItMost: 'Urban office workers, individuals with dark skin phenotypes living indoors, and individuals with osteopenia',
  },
  {
    id: 'vitamin_b12',
    name: 'Vitamin B12 (Cobalamin / Methylcobalamin)',
    chemicalOrFormDescription: 'Cyanocobalamin or Methylcobalamin sublingual tablets or capsules',
    summary:
      'An essential water-soluble cofactor required for DNA synthesis, normal hematopoiesis (red blood cell production), and maintenance of the axonal myelin sheath. Plant foods contain no bioavailable B12, creating an acute deficiency rate exceeding 80% among strict Indian vegetarians and vegans.',
    evidenceRating: 'Strong Supporting Evidence',
    potentialBenefits: [
      'Prevention and reversal of megaloblastic anemia and severe chronic fatigue.',
      'Prevention of irreversible peripheral neuropathy, paresthesia, and subacute combined degeneration of the spinal cord.',
      'Normal remethylation of homocysteine to methionine, mitigating cardiovascular disease risk.',
      'Maintenance of cognitive speed, memory consolidation, and mental clarity.',
    ],
    commonRisks: [
      'Virtually non-toxic; excess water-soluble B12 is eliminated via urine (may impart a bright neon-yellow hue).',
      'Rare transient acneiform eruptions reported in hyper-susceptible individuals receiving high-dose parenteral injections.',
    ],
    knownInteractions: [
      'Metformin (standard diabetes medication) impairs calcium-dependent ileal absorption of B12, causing deficiency in 10-30% of patients.',
      'Proton Pump Inhibitors (omeprazole, pantoprazole) and H2 blockers suppress gastric acid necessary to cleave B12 from dietary protein.',
    ],
    foodSources: ['Animal liver', 'Mutton', 'Fish', 'Eggs', 'Dairy (Milk, Paneer, Curd) in moderate amounts; absent in plants'],
    professionalAdviceNotes:
      'Serum B12 blood tests may appear falsely normal during functional deficiency; testing Methylmalonic Acid (MMA) or Holo-transcobalamin provides definitive diagnostic clarity. Vegetarians and vegans should take supplemental B12 as a non-negotiable daily or weekly protocol.',
    reliableReferences: [
      {
        title: 'Vitamin B12: Fact Sheet for Health Professionals',
        publisher: 'National Institutes of Health (NIH) Office of Dietary Supplements',
        url: 'https://ods.od.nih.gov/factsheets/VitaminB12-HealthProfessional/',
        year: 2024,
      },
      {
        title: 'High prevalence of vitamin B12 deficiency in an urban Indian population',
        publisher: 'Journal of the Association of Physicians of India (JAPI)',
        url: 'https://pubmed.ncbi.nlm.nih.gov/15222247/',
        year: 2004,
      },
    ],
    dailyRecommendedMin: '2.4 mcg/day (RDA); practical oral supplement dose 500 to 1,000 mcg/day or 1,500 mcg weekly due to 1% passive diffusion rate',
    supplementalUpperLimit: 'No established Tolerable Upper Intake Level (UL) by NIH/FNB due to very low potential for toxicity',
    duplicationCategory: 'vitamin_b12',
    optimalTiming: 'Morning on an empty stomach or with a light meal; sublingual lozenges dissolve under tongue',
    whoNeedsItMost: 'Strict vegetarians, vegans, type 2 diabetics on long-term Metformin, and adults over 50 years with reduced gastric acid',
  },
  {
    id: 'iron_supplement',
    name: 'Iron (Ferrous Bisglycinate / Fumarate)',
    chemicalOrFormDescription: 'Ferrous Bisglycinate Chelate (gentle on stomach) or Ferrous Ascorbate',
    summary:
      'An essential micronutrient component of hemoglobin, myoglobin, and cytochrome enzymes in mitochondrial respiration. High clinical prevalence of iron deficiency anemia in India, particularly among menstruating females, pregnant women, and plant-based eaters whose diets are rich in non-heme iron inhibitors (phytates, tea tannins).',
    evidenceRating: 'Strong Supporting Evidence',
    potentialBenefits: [
      'Restoration of optimal hemoglobin and ferritin levels in diagnosed iron-deficiency anemia.',
      'Significant improvement in aerobic exercise endurance, VO2 max, and muscle fatigue resistance.',
      'Reduction in brain fog, cold intolerance, dizziness, and cognitive lethargy.',
    ],
    commonRisks: [
      'Gastrointestinal irritation: constipation, dark/black stools, abdominal cramping, and nausea.',
      'High risk of organ toxicity (hemochromatosis) if taken without a confirmed clinical deficiency; iron accumulates in liver and heart tissue.',
    ],
    knownInteractions: [
      'Calcium, milk, tea (tannins), and coffee (chlorogenic acid) severely inhibit non-heme iron absorption by 50-90%.',
      'Vitamin C (Ascorbic Acid) significantly enhances non-heme iron absorption by reducing ferric iron to ferrous iron.',
      'Decreases absorption of tetracycline, fluoroquinolones, and levothyroxine.',
    ],
    foodSources: ['Mutton', 'Chicken liver', 'Spinach (Palak)', 'Rajma', 'Kala Chana', 'Soya Chunks', 'Jaggery (minimal)'],
    professionalAdviceNotes:
      'NEVER supplement iron without a complete blood count (CBC) and serum ferritin test. Men and postmenopausal women rarely need supplemental iron unless experiencing occult gastrointestinal bleeding. Ferrous bisglycinate chelate is far better tolerated than traditional ferrous sulfate.',
    reliableReferences: [
      {
        title: 'Iron: Fact Sheet for Health Professionals',
        publisher: 'National Institutes of Health (NIH) Office of Dietary Supplements',
        url: 'https://ods.od.nih.gov/factsheets/Iron-HealthProfessional/',
        year: 2024,
      },
      {
        title: 'Diagnosis and Management of Iron Deficiency Anemia in the 21st Century',
        publisher: 'American Journal of Hematology',
        url: 'https://onlinelibrary.wiley.com/doi/full/10.1002/ajh.25620',
        year: 2020,
      },
    ],
    dailyRecommendedMin: '8 mg/day for adult men; 18 mg/day for premenopausal adult women (therapeutic deficiency doses are higher under MD guidance)',
    supplementalUpperLimit: '45 mg/day of elemental iron (NIH Tolerable Upper Intake Level for adults)',
    duplicationCategory: 'iron',
    optimalTiming: 'Take in the morning on an empty stomach with a glass of water or citrus juice (Vitamin C); avoid dairy, tea, and coffee for 2 hours',
    whoNeedsItMost: 'Menstruating females with documented low serum ferritin (<30 ng/mL), endurance runners, and vegetarian pregnant women',
  },
  {
    id: 'zinc_supplement',
    name: 'Zinc (Zinc Picolinate / Gluconate)',
    chemicalOrFormDescription: 'Zinc Picolinate or Zinc Bisglycinate (high bioavailability chelates)',
    summary:
      'An essential catalytic trace mineral for more than 300 metalloenzymes involved in cellular DNA repair, protein synthesis, wound healing, testosterone regulation, and T-lymphocyte immune competence. High phytate intake in cereal-based Indian diets substantially binds dietary zinc.',
    evidenceRating: 'Strong Supporting Evidence',
    potentialBenefits: [
      'Maintenance of robust cellular immune defenses against viral pathogens.',
      'Shortens the duration of the common cold when administered as zinc acetate or gluconate lozenges within 24 hours of symptom onset.',
      'Accelerated wound healing and reduction in inflammatory acne lesions.',
      'Supports healthy testosterone levels in men who have subclinical zinc deficiencies.',
    ],
    commonRisks: [
      'Acute nausea, gastric distress, and metallic taste if consumed on an empty stomach.',
      'Chronic excessive supplementation (>40mg/day) induces severe secondary copper deficiency, microcytic anemia, and suppresses HDL cholesterol.',
    ],
    knownInteractions: [
      'Directly competes with copper and iron for divalent metal transporter 1 (DMT1) uptake in the small intestine.',
      'Significantly reduces bioavailability of fluoroquinolone and tetracycline antibiotics.',
    ],
    foodSources: ['Oysters', 'Mutton', 'Pumpkin Seeds', 'Roasted Peanuts', 'Paneer', 'Chickpeas'],
    professionalAdviceNotes:
      'Avoid chronic standalone high-dose zinc (>25mg/day) without balancing 1-2mg of dietary copper. Always consume with food to prevent gastric nausea.',
    reliableReferences: [
      {
        title: 'Zinc: Fact Sheet for Health Professionals',
        publisher: 'National Institutes of Health (NIH) Office of Dietary Supplements',
        url: 'https://ods.od.nih.gov/factsheets/Zinc-HealthProfessional/',
        year: 2024,
      },
      {
        title: 'Zinc and Immune Function: The Biological Basis of Altered Resistance to Infection',
        publisher: 'American Journal of Clinical Nutrition',
        url: 'https://academic.oup.com/ajcn/article/68/2/447S/4648600',
        year: 1998,
      },
    ],
    dailyRecommendedMin: '8 mg/day for adult women; 11 mg/day for adult men (RDA)',
    supplementalUpperLimit: '40 mg/day of elemental zinc (NIH Tolerable Upper Intake Level for adults)',
    duplicationCategory: 'zinc',
    optimalTiming: 'Take with a substantial meal (lunch or dinner); do not consume on an empty stomach',
    whoNeedsItMost: 'Individuals suffering from recurrent viral infections, severe inflammatory acne, or strict plant-based diets high in phytates',
  },
  {
    id: 'magnesium_supplement',
    name: 'Magnesium (Glycinate / Citrate)',
    chemicalOrFormDescription: 'Magnesium Bisglycinate Chelate (calming / high absorption) or Magnesium Citrate',
    summary:
      'An indispensable intracellular cofactor in over 600 enzymatic reactions, regulating aerobic cellular energy production (ATP-Mg complexes), neuromuscular excitability, cardiac rhythm, vascular muscle tone, and sleep architecture.',
    evidenceRating: 'Strong Supporting Evidence',
    potentialBenefits: [
      'Improvement in sleep onset latency and deep slow-wave sleep via positive modulation of GABA receptors.',
      'Reduction in muscle cramping, spasms, and delayed onset muscle soreness (DOMS).',
      'Modest reduction in blood pressure and vascular endothelial resistance.',
      'Improved glycemic control and insulin sensitivity in individuals with metabolic syndrome.',
    ],
    commonRisks: [
      'Osmotic diarrhea and loose stools when using poorly absorbed forms like Magnesium Oxide; chelated Bisglycinate exhibits exceptional GI tolerance.',
    ],
    knownInteractions: [
      'May decrease intestinal absorption of bisphosphonates (osteoporosis drugs) and quinolone/tetracycline antibiotics if taken simultaneously.',
      'Competes with high-dose calcium for intestinal transport channels.',
    ],
    foodSources: ['Spinach (Palak)', 'Pumpkin Seeds', 'Almonds', 'Rolled Oats', 'Dark Chocolate (70%+)', 'Rajma'],
    professionalAdviceNotes:
      'Magnesium Bisglycinate is ideal for evening consumption due to the inhibitory neurotransmitter action of glycine. Magnesium Citrate is preferable if mild laxative support is desired. Serum magnesium blood tests are notoriously insensitive because less than 1% of total body magnesium resides in extracellular serum.',
    reliableReferences: [
      {
        title: 'Magnesium: Fact Sheet for Health Professionals',
        publisher: 'National Institutes of Health (NIH) Office of Dietary Supplements',
        url: 'https://ods.od.nih.gov/factsheets/Magnesium-HealthProfessional/',
        year: 2024,
      },
      {
        title: 'The effect of magnesium supplementation on primary insomnia in elderly: A double-blind placebo-controlled clinical trial',
        publisher: 'Journal of Research in Medical Sciences',
        url: 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC3703169/',
        year: 2012,
      },
    ],
    dailyRecommendedMin: '310 to 420 mg/day of total elemental magnesium from food and supplements combined (RDA)',
    supplementalUpperLimit: '350 mg/day of supplemental elemental magnesium (NIH UL for supplements alone, excluding food sources)',
    duplicationCategory: 'magnesium',
    optimalTiming: 'Evening, approximately 30 to 60 minutes before bedtime',
    whoNeedsItMost: 'Hard-training athletes losing electrolytes through sweat, individuals with poor sleep quality, and those consuming refined diets',
  },
  {
    id: 'omega3_fish_oil',
    name: 'Omega-3 Fish Oil (EPA & DHA)',
    chemicalOrFormDescription: 'Molecularly Distilled Triglyceride-form Fish Oil (High EPA + DHA concentration)',
    summary:
      'Essential long-chain polyunsaturated fatty acids: Eicosapentaenoic Acid (EPA) and Docosahexaenoic Acid (DHA). EPA acts as an anti-inflammatory eicosanoid substrate displacing arachidonic acid, while DHA is an integral structural constituent of cerebral neuronal membranes and retinal photoreceptor cells.',
    evidenceRating: 'Strong Supporting Evidence',
    potentialBenefits: [
      'Clinically established reduction in serum triglycerides by 20 to 30% in hypertriglyceridemic individuals.',
      'Suppression of systemic inflammatory biomarkers (hs-CRP, IL-6, TNF-alpha).',
      'Improvement in arterial compliance, endothelial nitric oxide synthesis, and blood pressure.',
      'Modest reduction in exercise-induced muscle soreness and joint inflammation.',
    ],
    commonRisks: [
      'Fishy burps / eructation (mitigated by using enteric-coated softgels or consuming with a chilled meal).',
      'Mild antiplatelet effect; high doses (>3,000 mg/day) may slightly increase bleeding times.',
    ],
    knownInteractions: [
      'Anticoagulants and antiplatelet drugs (Warfarin, Aspirin, Clopidogrel) — exercise caution and monitor INR when introducing high-dose fish oil.',
    ],
    foodSources: ['Salmon', 'Mackerel', 'Sardines', 'Rohu/Pomfret in modest amounts; Algal Oil for vegans'],
    professionalAdviceNotes:
      'Look at the active EPA and DHA content on the nutrition label, not the total fish oil mg. A 1,000mg cheap capsule might only contain 300mg of active omega-3s. Vegan algae oil provides direct bioavailable EPA/DHA without fish. Plant ALA from flax/walnuts converts to EPA at <5% and DHA at <0.5% in humans.',
    reliableReferences: [
      {
        title: 'Omega-3 Fatty Acids: Fact Sheet for Health Professionals',
        publisher: 'National Institutes of Health (NIH) Office of Dietary Supplements',
        url: 'https://ods.od.nih.gov/factsheets/Omega3FattyAcids-HealthProfessional/',
        year: 2024,
      },
      {
        title: 'Omega-3 Polyunsaturated Fatty Acids and Cardiovascular Health: New Insights From Recent Clinical Trials',
        publisher: 'Circulation (American Heart Association)',
        url: 'https://www.ahajournals.org/doi/10.1161/CIRCULATIONAHA.114.015176',
        year: 2015,
      },
    ],
    dailyRecommendedMin: '250 to 500 mg combined EPA + DHA for general health; 1,000 to 2,000 mg for targeted anti-inflammatory/lipid management',
    supplementalUpperLimit: 'FDA considers up to 3,000 mg/day (3g) of combined EPA/DHA generally safe; EFSA sets safe upper threshold at 5,000 mg/day',
    duplicationCategory: 'omega_3',
    optimalTiming: 'Take with a meal containing dietary fats to optimize pancreatic lipase activation and absorption',
    whoNeedsItMost: 'Individuals who do not consume 2-3 servings of cold-water fatty marine fish weekly, and individuals with elevated triglycerides',
  },
  {
    id: 'caffeine_supplement',
    name: 'Caffeine Anhydrous',
    chemicalOrFormDescription: 'Caffeine Anhydrous tablets, capsules, or standardized natural coffee extract',
    summary:
      'The most widely consumed central nervous system stimulant. Acts primarily as a competitive antagonist of adenosine A1 and A2A receptors in the brain, blunting perceived exertion (RPE), enhancing motor unit recruitment, and mobilizing intracellular calcium in skeletal muscle.',
    evidenceRating: 'Strong Supporting Evidence',
    potentialBenefits: [
      'Documented 3 to 7% increase in muscular endurance, peak anaerobic power output, and time-to-exhaustion.',
      'Marked reduction in the subjective rate of perceived exertion (RPE) during high-intensity training.',
      'Elevation in resting metabolic rate and acute fatty acid oxidation via catecholamine release.',
      'Sustained mental alertness, reaction velocity, and cognitive focus.',
    ],
    commonRisks: [
      'Acute tachycardia, palpitations, psychomotor agitation, and heightened anxiety in caffeine-sensitive individuals.',
      'Disruption of sleep architecture, suppression of slow-wave sleep, and reduction in total REM sleep if consumed within 8 hours of bedtime.',
      'Physical tolerance, dependency, and withdrawal cefalea (headaches) upon sudden cessation.',
    ],
    knownInteractions: [
      'Ephedrine / Synephrine: synergistic elevation in blood pressure and cardiac workload.',
      'Fluvoxamine, oral contraceptives, and cimetidine significantly inhibit hepatic CYP1A2 clearance, doubling caffeine half-life.',
    ],
    foodSources: ['Coffee (Filter coffee, espresso)', 'Black Tea', 'Green Tea', 'Dark Chocolate'],
    professionalAdviceNotes:
      'Avoid chronic all-day caffeine consumption. Maintain a strict caffeine curfew: cut off intake at least 8 to 10 hours prior to planned sleep. To preserve ergogenic potency, consider cycling off caffeine periodically.',
    reliableReferences: [
      {
        title: 'International Society of Sports Nutrition position stand: caffeine and exercise performance',
        publisher: 'JISSN',
        url: 'https://jissn.biomedcentral.com/articles/10.1186/s12970-020-00383-4',
        year: 2021,
      },
      {
        title: 'Caffeine: A Double-Blind Review of Its Ergogenic and Cognitive Properties',
        publisher: 'Sports Medicine',
        url: 'https://link.springer.com/article/10.2165/00007256-200131110-00002',
        year: 2001,
      },
    ],
    dailyRecommendedMin: '3 to 6 mg/kg body weight consumed 45 to 60 minutes pre-exercise for acute ergogenic sports benefits',
    supplementalUpperLimit: '400 mg/day for healthy non-pregnant adults (FDA and EFSA recognized safe upper guideline)',
    duplicationCategory: 'caffeine',
    optimalTiming: '45 to 60 minutes prior to intense physical training; strictly avoid after 2:00 PM to safeguard sleep quality',
    whoNeedsItMost: 'Athletes seeking maximal acute power or endurance performance, and individuals needing acute cognitive vigilance',
  },
  {
    id: 'biotin_supplement',
    name: 'Biotin (Vitamin B7 / Vitamin H)',
    chemicalOrFormDescription: 'Pure D-Biotin crystalline powder or capsules',
    summary:
      'An essential water-soluble B-complex vitamin serving as an obligatory coenzyme for five carboxylases involved in gluconeogenesis, fatty acid synthesis, and branched-chain amino acid catabolism.',
    evidenceRating: 'Limited or Mixed Evidence',
    potentialBenefits: [
      'Reversal of severe hair thinning, alopecia, and brittle nail splitting ONLY in individuals with clinically confirmed biotin deficiency or inborn metabolic errors.',
      'Essential nutrient for normal fetal development during pregnancy.',
    ],
    commonRisks: [
      'CRITICAL DIAGNOSTIC INTERFERENCE: High-dose biotin (>5,000 to 10,000 mcg) directly binds streptavidin in clinical laboratory immunoassays, causing falsely low troponin (leading to MISSED diagnoses of acute myocardial infarction / heart attack) and falsely elevated thyroid hormones (FT3, FT4) with falsely suppressed TSH.',
    ],
    knownInteractions: [
      'Anticonvulsant medications (carbamazepine, phenytoin, primidone) accelerate biotin catabolism, leading to depleted plasma levels.',
      'Chronic ingestion of raw egg whites (which contain avidin) irreversibly binds dietary biotin in the gastrointestinal tract, preventing absorption.',
    ],
    foodSources: ['Cooked Egg Yolks', 'Roasted Peanuts', 'Almonds', 'Sweet Potatoes', 'Mushrooms', 'Spinach'],
    professionalAdviceNotes:
      'Widely marketed as a miracle hair and nail supplement in commercial gummy vitamins, but robust clinical evidence shows zero cosmetic benefit in healthy non-deficient individuals. If taking high-dose biotin, discontinue for at least 72 hours before any clinical laboratory blood work to avoid potentially life-threatening misdiagnoses.',
    reliableReferences: [
      {
        title: 'Biotin: Fact Sheet for Health Professionals',
        publisher: 'National Institutes of Health (NIH) Office of Dietary Supplements',
        url: 'https://ods.od.nih.gov/factsheets/Biotin-HealthProfessional/',
        year: 2024,
      },
      {
        title: 'FDA Safety Communication: Biotin May Interfere with Lab Tests',
        publisher: 'U.S. Food and Drug Administration (FDA)',
        url: 'https://www.fda.gov/medical-devices/safety-communications/update-fda-warns-biotin-may-interfere-lab-tests',
        year: 2019,
      },
    ],
    dailyRecommendedMin: '30 mcg/day Adequate Intake (AI) for adults (easily fulfilled by standard whole-food diets)',
    supplementalUpperLimit: 'No official toxic UL established; however, FDA strongly warns against routine megadoses (>5,000 mcg) due to lab test falsification',
    duplicationCategory: 'biotin',
    optimalTiming: 'Morning with food if clinically indicated',
    whoNeedsItMost: 'Individuals with genetic biotinidase deficiency, severe malabsorption syndromes, or documented clinical deficiency',
  },
];

// -----------------------------------------------------------------------------
// HELPER UTILITIES & DUPLICATION DETECTOR
// -----------------------------------------------------------------------------

export function getFoodById(id: string): FoodItem | undefined {
  return INDIAN_NUTRITION_DATABASE.find((item) => item.id === id);
}

export function getFoodsByDietaryCategory(category: DietaryCategory): FoodItem[] {
  return INDIAN_NUTRITION_DATABASE.filter((item) => item.dietaryCategory === category);
}

export function searchFoods(query: string): FoodItem[] {
  const q = query.toLowerCase().trim();
  if (!q) return INDIAN_NUTRITION_DATABASE;
  return INDIAN_NUTRITION_DATABASE.filter(
    (item) =>
      item.name.toLowerCase().includes(q) ||
      (item.hindiName && item.hindiName.toLowerCase().includes(q)) ||
      item.dietaryCategory.toLowerCase().includes(q)
  );
}

export function getSupplementById(id: string): SupplementItem | undefined {
  return EVIDENCE_BASED_SUPPLEMENTS.find((sup) => sup.id === id);
}

export function getSupplementsByEvidence(rating: EvidenceRating): SupplementItem[] {
  return EVIDENCE_BASED_SUPPLEMENTS.filter((sup) => sup.evidenceRating === rating);
}

export interface DuplicateSupplementWarning {
  category: string;
  count: number;
  matchingSupplements: string[];
  warningMessage: string;
}

/**
 * Detects dangerous or redundant overlapping supplements in an active user stack.
 * Prevents exceeding NIH Tolerable Upper Intake Levels (e.g. stacking multiple zinc or vitamin D products).
 */
export function detectSupplementDuplication(activeSupplementIds: string[]): DuplicateSupplementWarning[] {
  const categoryMap: Record<string, string[]> = {};

  for (const id of activeSupplementIds) {
    const supplement = EVIDENCE_BASED_SUPPLEMENTS.find((s) => s.id === id);
    if (!supplement) continue;
    const cat = supplement.duplicationCategory;
    if (!categoryMap[cat]) {
      categoryMap[cat] = [];
    }
    categoryMap[cat].push(supplement.name);
  }

  const warnings: DuplicateSupplementWarning[] = [];

  for (const [category, names] of Object.entries(categoryMap)) {
    if (names.length > 1) {
      warnings.push({
        category,
        count: names.length,
        matchingSupplements: names,
        warningMessage: `Potential duplication detected for category [${category}]. You have ${names.length} overlapping products (${names.join(', ')}). Stacking multiple sources can exceed the NIH Tolerable Upper Intake Level (UL). Consult a physician or dietitian.`,
      });
    }
  }

  return warnings;
}

export interface MacroCalculationResult {
  totalCalories: number;
  totalProteinGrams: number;
  totalCarbsGrams: number;
  totalFatsGrams: number;
  totalFiberGrams: number;
}

/**
 * Aggregates macro values for a meal comprising multiple food items and their respective gram portions.
 */
export function calculateMealMacros(
  items: Array<{ foodId: string; grams: number }>
): MacroCalculationResult {
  return items.reduce(
    (acc, item) => {
      const food = getFoodById(item.foodId);
      if (!food) return acc;
      const multiplier = item.grams / 100;
      return {
        totalCalories: Math.round(acc.totalCalories + food.caloriesPer100g * multiplier),
        totalProteinGrams: Number((acc.totalProteinGrams + food.proteinGrams * multiplier).toFixed(1)),
        totalCarbsGrams: Number((acc.totalCarbsGrams + food.carbsGrams * multiplier).toFixed(1)),
        totalFatsGrams: Number((acc.totalFatsGrams + food.fatsGrams * multiplier).toFixed(1)),
        totalFiberGrams: Number((acc.totalFiberGrams + food.fiberGrams * multiplier).toFixed(1)),
      };
    },
    {
      totalCalories: 0,
      totalProteinGrams: 0,
      totalCarbsGrams: 0,
      totalFatsGrams: 0,
      totalFiberGrams: 0,
    }
  );
}
