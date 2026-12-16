/**
 * Standard Indian homemade dish recipes expressed strictly as ingredient quantities.
 * Nutrition is NEVER hardcoded here — it is dynamically computed from verified
 * per-100g ingredient data in indianIngredients.js by nutritionCalculator.js.
 *
 * Users can inspect and customize any ingredient weight before logging.
 */
export const INDIAN_DISHES = [
  {
    id: 'chapati_roti',
    name: 'Whole Wheat Chapati / Phulka',
    category: 'Indian Breads',
    aliases: ['chapati', 'chapatis', 'roti', 'rotis', 'phulka', 'wheat roti'],
    defaultServingUnit: 'piece',
    defaultServingGrams: 35,
    notes: '1 medium homemade chapati (~30g whole wheat atta + light ghee brush).',
    ingredients: [
      { ingredientId: 'whole_wheat_atta', grams: 30 },
      { ingredientId: 'ghee', grams: 1 }
    ]
  },
  {
    id: 'phulka_plain',
    name: 'Plain Phulka (Without Ghee)',
    category: 'Indian Breads',
    aliases: ['phulka', 'dry roti', 'plain roti', 'oil free chapati'],
    defaultServingUnit: 'piece',
    defaultServingGrams: 34,
    notes: '1 medium dry-roasted whole wheat phulka (~30g atta, no ghee).',
    ingredients: [{ ingredientId: 'whole_wheat_atta', grams: 30 }]
  },
  {
    id: 'jwari_bhakri',
    name: 'Jwari Bhakri (Sorghum Millet Flatbread)',
    category: 'Indian Breads',
    aliases: ['jwari bhakri', 'jowar bhakri', 'bhakri', 'jowar roti', 'jwari'],
    defaultServingUnit: 'piece',
    defaultServingGrams: 85,
    notes: '1 medium homemade jwari bhakri (~55g jowar flour + water).',
    ingredients: [{ ingredientId: 'jowar_flour', grams: 55 }]
  },
  {
    id: 'bajri_bhakri',
    name: 'Bajri Bhakri (Pearl Millet Flatbread)',
    category: 'Indian Breads',
    aliases: ['bajri bhakri', 'bajra bhakri', 'bhakri', 'bajra roti', 'bajri'],
    defaultServingUnit: 'piece',
    defaultServingGrams: 85,
    notes: '1 medium homemade bajri bhakri (~55g bajra flour + water).',
    ingredients: [{ ingredientId: 'bajra_flour', grams: 55 }]
  },
  {
    id: 'nagli_bhakri',
    name: 'Nagli / Nachni Bhakri (Ragi Flatbread)',
    category: 'Indian Breads',
    aliases: ['nagli bhakri', 'nachni bhakri', 'ragi bhakri', 'ragi roti', 'bhakri', 'nagli', 'nachni'],
    defaultServingUnit: 'piece',
    defaultServingGrams: 85,
    notes: '1 medium nagli/ragi bhakri (~55g finger millet flour, rich in calcium & fibre).',
    ingredients: [{ ingredientId: 'ragi_nagli_flour', grams: 55 }]
  },
  {
    id: 'kalna_bhakri',
    name: 'Kalana / Kalane Bhakri (Multigrain Millet)',
    category: 'Indian Breads',
    aliases: ['kalana bhakri', 'kalane bhakri', 'kalna bhakri', 'kalane', 'kalana', 'multigrain bhakri', 'bhakri'],
    defaultServingUnit: 'piece',
    defaultServingGrams: 85,
    notes: '1 medium traditional mixed-flour kalana bhakri (jowar, bajra, nagli & besan).',
    ingredients: [
      { ingredientId: 'jowar_flour', grams: 20 },
      { ingredientId: 'bajra_flour', grams: 15 },
      { ingredientId: 'ragi_nagli_flour', grams: 10 },
      { ingredientId: 'besan_chickpea_flour', grams: 10 }
    ]
  },
  {
    id: 'rice_bhakri',
    name: 'Tandalachi Bhakri (Rice Flour Bhakri)',
    category: 'Indian Breads',
    aliases: ['rice bhakri', 'tandalachi bhakri', 'ukadichi bhakri', 'bhakri'],
    defaultServingUnit: 'piece',
    defaultServingGrams: 80,
    notes: '1 medium konkani/maharashtrian rice bhakri (~50g rice flour).',
    ingredients: [{ ingredientId: 'rice_flour', grams: 50 }]
  },
  {
    id: 'plain_paratha',
    name: 'Whole Wheat Plain Paratha',
    category: 'Indian Breads',
    aliases: ['paratha', 'plain paratha', 'triangle paratha', 'parantha'],
    defaultServingUnit: 'piece',
    defaultServingGrams: 55,
    notes: '1 medium whole wheat paratha roasted with 4g ghee.',
    ingredients: [
      { ingredientId: 'whole_wheat_atta', grams: 40 },
      { ingredientId: 'ghee', grams: 4 }
    ]
  },
  {
    id: 'aloo_paratha',
    name: 'Aloo Paratha (Potato Stuffed)',
    category: 'Indian Breads',
    aliases: ['aloo paratha', 'alu paratha', 'stuffed paratha'],
    defaultServingUnit: 'piece',
    defaultServingGrams: 125,
    notes: '1 medium potato-stuffed whole wheat paratha with ghee.',
    ingredients: [
      { ingredientId: 'whole_wheat_atta', grams: 40 },
      { ingredientId: 'potato', grams: 65 },
      { ingredientId: 'onion', grams: 10 },
      { ingredientId: 'ghee', grams: 5 },
      { ingredientId: 'salt_common', grams: 0.6 }
    ]
  },
  {
    id: 'toor_dal_tadka',
    name: 'Homemade Toor Dal (Arhar Dal Tadka)',
    category: 'Dals & Legumes',
    aliases: ['dal', 'toor dal', 'arhar dal', 'dal tadka', 'yellow dal', 'dal fry'],
    defaultServingUnit: 'bowl (katori)',
    defaultServingGrams: 180,
    notes: '1 medium katori (~180g cooked dal prepared from 30g dry toor dal + tempering).',
    ingredients: [
      { ingredientId: 'toor_dal_raw', grams: 30 },
      { ingredientId: 'onion', grams: 15 },
      { ingredientId: 'tomato', grams: 20 },
      { ingredientId: 'ghee', grams: 3 },
      { ingredientId: 'salt_common', grams: 0.8 }
    ]
  },
  {
    id: 'moong_dal',
    name: 'Yellow Moong Dal',
    category: 'Dals & Legumes',
    aliases: ['moong dal', 'mung dal', 'plain dal'],
    defaultServingUnit: 'bowl (katori)',
    defaultServingGrams: 180,
    notes: '1 medium katori (~180g cooked yellow moong dal with light tadka).',
    ingredients: [
      { ingredientId: 'moong_dal_raw', grams: 30 },
      { ingredientId: 'tomato', grams: 15 },
      { ingredientId: 'ghee', grams: 2.5 },
      { ingredientId: 'salt_common', grams: 0.7 }
    ]
  },
  {
    id: 'sponge_gourd_sabji',
    name: 'Sponge Gourd Sabji (Turai / Gilka)',
    category: 'Vegetables & Sabji',
    aliases: ['sponge gourd sabji', 'sponge gourd', 'turai', 'tori', 'ridge gourd', 'gilka'],
    defaultServingUnit: 'bowl (katori)',
    defaultServingGrams: 150,
    notes: '1 medium katori (~150g cooked turai sabji with onion, tomato & light oil).',
    ingredients: [
      { ingredientId: 'sponge_gourd', grams: 160 },
      { ingredientId: 'onion', grams: 20 },
      { ingredientId: 'tomato', grams: 20 },
      { ingredientId: 'cooking_oil', grams: 4 },
      { ingredientId: 'salt_common', grams: 0.7 }
    ]
  },
  {
    id: 'bottle_gourd_sabji',
    name: 'Bottle Gourd Sabji (Lauki / Dudhi)',
    category: 'Vegetables & Sabji',
    aliases: ['lauki', 'bottle gourd', 'dudhi', 'lauki sabji', 'ghiya'],
    defaultServingUnit: 'bowl (katori)',
    defaultServingGrams: 150,
    notes: '1 medium katori cooked lauki curry.',
    ingredients: [
      { ingredientId: 'bottle_gourd', grams: 170 },
      { ingredientId: 'onion', grams: 20 },
      { ingredientId: 'tomato', grams: 25 },
      { ingredientId: 'cooking_oil', grams: 4 },
      { ingredientId: 'salt_common', grams: 0.7 }
    ]
  },
  {
    id: 'curd_dahi',
    name: 'Plain Homemade Curd (Dahi)',
    category: 'Dairy & Accompaniments',
    aliases: ['curd', 'dahi', 'yogurt', 'plain curd'],
    defaultServingUnit: 'bowl (katori)',
    defaultServingGrams: 150,
    notes: '1 medium katori (~150g plain unsweetened curd).',
    ingredients: [{ ingredientId: 'curd_dahi', grams: 150 }]
  },
  {
    id: 'steamed_rice',
    name: 'Steamed White Rice (Chawal)',
    category: 'Rice & Grains',
    aliases: ['rice', 'steamed rice', 'plain rice', 'chawal', 'bhat', 'jeera rice'],
    defaultServingUnit: 'bowl (katori)',
    defaultServingGrams: 150,
    notes: '1 medium katori (~150g cooked rice made from ~50g raw milled rice).',
    ingredients: [{ ingredientId: 'rice_raw', grams: 50 }]
  },
  {
    id: 'kanda_poha',
    name: 'Kanda Poha (with Peanuts)',
    category: 'Breakfast & Snacks',
    aliases: ['poha', 'kanda poha', 'batata poha', 'flattened rice'],
    defaultServingUnit: 'plate',
    defaultServingGrams: 180,
    notes: '1 medium breakfast plate (~60g dry poha, onion, peanuts & tempering oil).',
    ingredients: [
      { ingredientId: 'poha_flattened_rice', grams: 60 },
      { ingredientId: 'onion', grams: 35 },
      { ingredientId: 'potato', grams: 30 },
      { ingredientId: 'peanuts', grams: 12 },
      { ingredientId: 'cooking_oil', grams: 5 },
      { ingredientId: 'salt_common', grams: 0.9 }
    ]
  },
  {
    id: 'moong_khichdi',
    name: 'Moong Dal Khichdi',
    category: 'Rice & Grains',
    aliases: ['khichdi', 'dal khichdi', 'moong dal khichdi'],
    defaultServingUnit: 'bowl',
    defaultServingGrams: 250,
    notes: '1 generous bowl cooked from 40g rice + 30g moong dal + ghee.',
    ingredients: [
      { ingredientId: 'rice_raw', grams: 40 },
      { ingredientId: 'moong_dal_raw', grams: 30 },
      { ingredientId: 'ghee', grams: 5 },
      { ingredientId: 'salt_common', grams: 1.0 }
    ]
  },
  {
    id: 'palak_paneer',
    name: 'Palak Paneer',
    category: 'Vegetables & Sabji',
    aliases: ['palak paneer', 'spinach paneer'],
    defaultServingUnit: 'bowl (katori)',
    defaultServingGrams: 180,
    notes: '1 medium bowl with 70g paneer in spinach-tomato-onion gravy.',
    ingredients: [
      { ingredientId: 'spinach_palak', grams: 130 },
      { ingredientId: 'paneer', grams: 70 },
      { ingredientId: 'onion', grams: 25 },
      { ingredientId: 'tomato', grams: 30 },
      { ingredientId: 'cooking_oil', grams: 6 },
      { ingredientId: 'salt_common', grams: 0.9 }
    ]
  },
  {
    id: 'bhindi_sabji',
    name: 'Bhindi Masala / Bhindi Sabji',
    category: 'Vegetables & Sabji',
    aliases: ['bhindi', 'bhindi masala', 'bhindi sabji', 'okra stir fry'],
    defaultServingUnit: 'bowl (katori)',
    defaultServingGrams: 140,
    notes: '1 medium katori dry stir-fried okra with onion.',
    ingredients: [
      { ingredientId: 'okra_bhindi', grams: 150 },
      { ingredientId: 'onion', grams: 35 },
      { ingredientId: 'cooking_oil', grams: 6 },
      { ingredientId: 'salt_common', grams: 0.8 }
    ]
  },
  {
    id: 'aloo_gobhi',
    name: 'Aloo Gobhi Sabji',
    category: 'Vegetables & Sabji',
    aliases: ['aloo gobhi', 'aloo gobi', 'cauliflower potato'],
    defaultServingUnit: 'bowl (katori)',
    defaultServingGrams: 160,
    notes: '1 medium katori cauliflower and potato dry curry.',
    ingredients: [
      { ingredientId: 'cauliflower', grams: 110 },
      { ingredientId: 'potato', grams: 55 },
      { ingredientId: 'onion', grams: 20 },
      { ingredientId: 'tomato', grams: 25 },
      { ingredientId: 'cooking_oil', grams: 6 },
      { ingredientId: 'salt_common', grams: 0.8 }
    ]
  },
  {
    id: 'rajma_masala',
    name: 'Rajma Curry (Kidney Beans)',
    category: 'Dals & Legumes',
    aliases: ['rajma', 'rajma curry', 'rajma masala', 'kidney bean curry'],
    defaultServingUnit: 'bowl (katori)',
    defaultServingGrams: 200,
    notes: '1 medium bowl cooked from 45g dry rajma in onion-tomato gravy.',
    ingredients: [
      { ingredientId: 'rajma_raw', grams: 45 },
      { ingredientId: 'onion', grams: 30 },
      { ingredientId: 'tomato', grams: 45 },
      { ingredientId: 'cooking_oil', grams: 5 },
      { ingredientId: 'salt_common', grams: 1.0 }
    ]
  },
  {
    id: 'chana_masala',
    name: 'Chana Masala / Chole',
    category: 'Dals & Legumes',
    aliases: ['chole', 'chana masala', 'kabuli chana'],
    defaultServingUnit: 'bowl (katori)',
    defaultServingGrams: 200,
    notes: '1 medium bowl cooked from 45g dry chickpeas in onion-tomato masala.',
    ingredients: [
      { ingredientId: 'chana_raw', grams: 45 },
      { ingredientId: 'onion', grams: 30 },
      { ingredientId: 'tomato', grams: 45 },
      { ingredientId: 'cooking_oil', grams: 6 },
      { ingredientId: 'salt_common', grams: 1.0 }
    ]
  },
  {
    id: 'idli',
    name: 'Steamed Idli',
    category: 'Breakfast & Snacks',
    aliases: ['idli', 'idlis', 'steamed idli'],
    defaultServingUnit: 'piece',
    defaultServingGrams: 45,
    notes: '1 medium steamed idli (~12g raw rice + ~5g raw urad dal fermented).',
    ingredients: [
      { ingredientId: 'rice_raw', grams: 12 },
      { ingredientId: 'urad_dal_raw', grams: 5 },
      { ingredientId: 'salt_common', grams: 0.25 }
    ]
  },
  {
    id: 'plain_dosa',
    name: 'Plain Sada Dosa',
    category: 'Breakfast & Snacks',
    aliases: ['dosa', 'plain dosa', 'sada dosa'],
    defaultServingUnit: 'piece',
    defaultServingGrams: 75,
    notes: '1 medium crisp dosa (~22g raw rice + ~8g urad dal + ~2g cooking oil).',
    ingredients: [
      { ingredientId: 'rice_raw', grams: 22 },
      { ingredientId: 'urad_dal_raw', grams: 8 },
      { ingredientId: 'cooking_oil', grams: 2 },
      { ingredientId: 'salt_common', grams: 0.4 }
    ]
  },
  {
    id: 'besan_chilla',
    name: 'Besan Chilla (Savory Chickpea Crepe)',
    category: 'Breakfast & Snacks',
    aliases: ['besan chilla', 'chilla', 'besan cheela'],
    defaultServingUnit: 'piece',
    defaultServingGrams: 80,
    notes: '1 medium besan chilla with onion, tomato & light oil.',
    ingredients: [
      { ingredientId: 'besan_chickpea_flour', grams: 35 },
      { ingredientId: 'onion', grams: 20 },
      { ingredientId: 'tomato', grams: 15 },
      { ingredientId: 'cooking_oil', grams: 3 },
      { ingredientId: 'salt_common', grams: 0.5 }
    ]
  },
  {
    id: 'upma_suji',
    name: 'Vegetable Suji Upma',
    category: 'Breakfast & Snacks',
    aliases: ['upma', 'rava upma', 'suji upma'],
    defaultServingUnit: 'bowl',
    defaultServingGrams: 180,
    notes: '1 medium bowl made with 45g suji, green peas, onion & oil.',
    ingredients: [
      { ingredientId: 'suji_semolina', grams: 45 },
      { ingredientId: 'onion', grams: 25 },
      { ingredientId: 'green_peas', grams: 20 },
      { ingredientId: 'cooking_oil', grams: 5 },
      { ingredientId: 'salt_common', grams: 0.8 }
    ]
  },
  {
    id: 'masala_chai',
    name: 'Milk Tea / Masala Chai (With Sugar)',
    category: 'Beverages',
    aliases: ['chai', 'masala chai', 'tea', 'milk tea'],
    defaultServingUnit: 'cup',
    defaultServingGrams: 150,
    notes: '1 standard cup (~80ml toned milk + water + 1 tsp sugar).',
    ingredients: [
      { ingredientId: 'milk_toned', grams: 80 },
      { ingredientId: 'sugar', grams: 5 }
    ]
  },
  {
    id: 'boiled_egg',
    name: 'Boiled Whole Egg',
    category: 'Protein & Eggs',
    aliases: ['boiled egg', 'egg', 'eggs'],
    defaultServingUnit: 'piece',
    defaultServingGrams: 50,
    notes: '1 medium whole boiled egg (~50g edible portion).',
    ingredients: [{ ingredientId: 'egg_whole', grams: 50 }]
  },
  {
    id: 'banana_medium',
    name: 'Banana (Ripe / Kela)',
    category: 'Fruits',
    aliases: ['banana', 'bananas', 'kela', 'fruit'],
    defaultServingUnit: 'piece',
    defaultServingGrams: 115,
    notes: '1 medium peeled banana (~115g edible portion).',
    ingredients: [{ ingredientId: 'banana_ripe', grams: 115 }]
  },
  {
    id: 'apple_medium',
    name: 'Fresh Apple (Seb)',
    category: 'Fruits',
    aliases: ['apple', 'apples', 'seb', 'fruit'],
    defaultServingUnit: 'piece',
    defaultServingGrams: 150,
    notes: '1 medium apple with skin (~150g edible portion).',
    ingredients: [{ ingredientId: 'apple_fresh', grams: 150 }]
  },
  {
    id: 'mango_bowl',
    name: 'Ripe Mango (Aam)',
    category: 'Fruits',
    aliases: ['mango', 'mangoes', 'aam', 'fruit'],
    defaultServingUnit: 'bowl',
    defaultServingGrams: 165,
    notes: '1 cup / bowl sliced mango (~165g edible portion).',
    ingredients: [{ ingredientId: 'mango_ripe', grams: 165 }]
  },
  {
    id: 'papaya_bowl',
    name: 'Fresh Papaya (Papita)',
    category: 'Fruits',
    aliases: ['papaya', 'papita', 'fruit'],
    defaultServingUnit: 'bowl',
    defaultServingGrams: 150,
    notes: '1 medium bowl cubed ripe papaya (~150g).',
    ingredients: [{ ingredientId: 'papaya_ripe', grams: 150 }]
  },
  {
    id: 'guava_medium',
    name: 'Fresh Guava (Amrud)',
    category: 'Fruits',
    aliases: ['guava', 'amrud', 'peru', 'fruit'],
    defaultServingUnit: 'piece',
    defaultServingGrams: 120,
    notes: '1 medium guava (~120g edible portion, very high in Vitamin C & fibre).',
    ingredients: [{ ingredientId: 'guava_fresh', grams: 120 }]
  },
  {
    id: 'pomegranate_bowl',
    name: 'Pomegranate Arils (Anar)',
    category: 'Fruits',
    aliases: ['pomegranate', 'anar', 'fruit'],
    defaultServingUnit: 'bowl',
    defaultServingGrams: 120,
    notes: '1 small bowl fresh pomegranate seeds (~120g).',
    ingredients: [{ ingredientId: 'pomegranate_arils', grams: 120 }]
  },
  {
    id: 'orange_medium',
    name: 'Fresh Orange (Santra)',
    category: 'Fruits',
    aliases: ['orange', 'oranges', 'santra', 'mosambi', 'citrus', 'fruit'],
    defaultServingUnit: 'piece',
    defaultServingGrams: 130,
    notes: '1 medium peeled orange (~130g edible portion).',
    ingredients: [{ ingredientId: 'orange_fresh', grams: 130 }]
  },
  {
    id: 'watermelon_bowl',
    name: 'Fresh Watermelon (Tarbooz)',
    category: 'Fruits',
    aliases: ['watermelon', 'tarbooz', 'fruit'],
    defaultServingUnit: 'bowl',
    defaultServingGrams: 180,
    notes: '1 medium bowl diced watermelon (~180g).',
    ingredients: [{ ingredientId: 'watermelon_fresh', grams: 180 }]
  },
  {
    id: 'grapes_bowl',
    name: 'Fresh Grapes (Angoor)',
    category: 'Fruits',
    aliases: ['grapes', 'grape', 'angoor', 'fruit'],
    defaultServingUnit: 'bowl',
    defaultServingGrams: 120,
    notes: '1 bowl fresh seedless grapes (~120g).',
    ingredients: [{ ingredientId: 'grapes_fresh', grams: 120 }]
  },
  {
    id: 'mixed_fruit_bowl',
    name: 'Mixed Fresh Fruit Bowl',
    category: 'Fruits',
    aliases: ['fruit bowl', 'mixed fruit', 'fruit salad', 'fruits'],
    defaultServingUnit: 'bowl',
    defaultServingGrams: 180,
    notes: '1 bowl mix of papaya, apple, banana & pomegranate.',
    ingredients: [
      { ingredientId: 'papaya_ripe', grams: 60 },
      { ingredientId: 'apple_fresh', grams: 50 },
      { ingredientId: 'banana_ripe', grams: 40 },
      { ingredientId: 'pomegranate_arils', grams: 30 }
    ]
  },
  {
    id: 'avocado_toast',
    name: 'Avocado Toast (Whole Wheat)',
    category: 'Breakfast & Snacks',
    aliases: ['avocado toast', 'avacado toast', 'avocado', 'avacado', 'toast'],
    defaultServingUnit: 'slice',
    defaultServingGrams: 95,
    notes: '1 slice whole wheat toast (~35g) topped with mashed avocado (~60g).',
    ingredients: [
      { ingredientId: 'whole_wheat_bread', grams: 35 },
      { ingredientId: 'avocado_raw', grams: 60 }
    ]
  },
  {
    id: 'cucumber_slices',
    name: 'Cucumber Salad (Kakdi / Kheera)',
    category: 'Salads',
    aliases: ['cucumber', 'cucumber salad', 'kakdi', 'kheera', 'salad'],
    defaultServingUnit: 'bowl',
    defaultServingGrams: 100,
    notes: '1 medium bowl sliced cucumber (~100g).',
    ingredients: [{ ingredientId: 'cucumber_fresh', grams: 100 }]
  },
  {
    id: 'beetroot_slices',
    name: 'Beetroot Salad (Beet / Chukandar)',
    category: 'Salads',
    aliases: ['beet', 'beetroot', 'beet salad', 'beetroot salad', 'chukandar', 'salad'],
    defaultServingUnit: 'bowl',
    defaultServingGrams: 100,
    notes: '1 small bowl fresh or boiled beetroot (~100g).',
    ingredients: [{ ingredientId: 'beetroot_fresh', grams: 100 }]
  },
  {
    id: 'carrot_slices',
    name: 'Carrot Salad (Gajar)',
    category: 'Salads',
    aliases: ['carrot', 'carrots', 'carrot salad', 'gajar', 'salad'],
    defaultServingUnit: 'piece / bowl',
    defaultServingGrams: 100,
    notes: '1 medium carrot or bowl of carrot sticks (~100g).',
    ingredients: [{ ingredientId: 'carrot_fresh', grams: 100 }]
  },
  {
    id: 'tomato_salad',
    name: 'Tomato Salad (Tamatar)',
    category: 'Salads',
    aliases: ['tomato', 'tomato salad', 'tamatar', 'salad'],
    defaultServingUnit: 'bowl',
    defaultServingGrams: 100,
    notes: '1 small bowl sliced fresh tomato (~100g).',
    ingredients: [{ ingredientId: 'tomato', grams: 100 }]
  },
  {
    id: 'cabbage_salad',
    name: 'Cabbage Salad (Patta Gobhi)',
    category: 'Salads',
    aliases: ['cabbage', 'cabbage salad', 'patta gobhi', 'kobi', 'salad'],
    defaultServingUnit: 'bowl',
    defaultServingGrams: 100,
    notes: '1 medium bowl shredded raw cabbage (~100g).',
    ingredients: [{ ingredientId: 'cabbage_fresh', grams: 100 }]
  },
  {
    id: 'onion_salad',
    name: 'Onion Salad / Slices (Kanda / Pyaaz)',
    category: 'Salads',
    aliases: ['onion', 'onion salad', 'kanda', 'pyaaz', 'salad'],
    defaultServingUnit: 'bowl',
    defaultServingGrams: 75,
    notes: '1 small bowl sliced raw onion (~75g).',
    ingredients: [{ ingredientId: 'onion', grams: 75 }]
  },
  {
    id: 'kakdi_koshimbir',
    name: 'Kakdi Koshimbir (Cucumber Curd)',
    category: 'Salads',
    aliases: ['koshimbir', 'kakdi koshimbir', 'cucumber raita', 'raita', 'dahi salad'],
    defaultServingUnit: 'bowl (katori)',
    defaultServingGrams: 140,
    notes: '1 medium bowl chopped cucumber with dahi, crushed peanuts & salt.',
    ingredients: [
      { ingredientId: 'cucumber_fresh', grams: 80 },
      { ingredientId: 'curd_dahi', grams: 50 },
      { ingredientId: 'peanuts', grams: 10 },
      { ingredientId: 'salt_common', grams: 0.4 }
    ]
  },
  {
    id: 'tak_buttermilk',
    name: 'Tak / Chaas (Spiced Buttermilk)',
    category: 'Dairy & Accompaniments',
    aliases: ['tak', 'taak', 'chaas', 'buttermilk', 'mattha', 'dahi'],
    defaultServingUnit: 'glass',
    defaultServingGrams: 200,
    notes: '1 tall glass homemade tak/chaas (~70g curd whisked in water + pinch of salt).',
    ingredients: [
      { ingredientId: 'curd_dahi', grams: 70 },
      { ingredientId: 'salt_common', grams: 0.5 }
    ]
  },
  {
    id: 'plain_milk_glass',
    name: 'Plain Milk (Toned / Glass)',
    category: 'Dairy & Accompaniments',
    aliases: ['milk', 'doodh', 'plain milk', 'warm milk'],
    defaultServingUnit: 'glass',
    defaultServingGrams: 200,
    notes: '1 glass (200ml) plain toned milk without sugar.',
    ingredients: [{ ingredientId: 'milk_toned', grams: 200 }]
  },
  {
    id: 'protein_shake_water',
    name: 'Whey Protein Shake (1 Scoop in Water)',
    category: 'Protein & Eggs',
    aliases: ['protein powder', 'whey protein', 'protein shake', 'whey', 'scoop'],
    defaultServingUnit: 'scoop',
    defaultServingGrams: 30,
    notes: '1 standard scoop (~30g) whey protein powder mixed in water.',
    ingredients: [{ ingredientId: 'protein_powder_whey', grams: 30 }]
  },
  {
    id: 'protein_shake_milk',
    name: 'Whey Protein Milkshake (1 Scoop in Milk)',
    category: 'Protein & Eggs',
    aliases: ['protein milk', 'whey milk', 'protein shake milk', 'protein powder'],
    defaultServingUnit: 'glass',
    defaultServingGrams: 230,
    notes: '1 scoop (30g) whey protein blended in 200ml toned milk.',
    ingredients: [
      { ingredientId: 'protein_powder_whey', grams: 30 },
      { ingredientId: 'milk_toned', grams: 200 }
    ]
  },
  {
    id: 'vada_pav',
    name: 'Vada Pav (Mumbai Batata Vada in Pav)',
    category: 'Indian Street Food',
    aliases: ['vada pav', 'vadapav', 'wada pav', 'batata vada pav', 'street food'],
    defaultServingUnit: 'piece',
    defaultServingGrams: 130,
    notes: '1 ladi pav with spiced potato vada fried in besan batter.',
    ingredients: [
      { ingredientId: 'white_bread_pav', grams: 45 },
      { ingredientId: 'potato', grams: 55 },
      { ingredientId: 'besan_chickpea_flour', grams: 15 },
      { ingredientId: 'cooking_oil', grams: 10 },
      { ingredientId: 'salt_common', grams: 0.7 }
    ]
  },
  {
    id: 'samosa_punjabi',
    name: 'Punjabi Samosa (Potato & Peas)',
    category: 'Indian Street Food',
    aliases: ['samosa', 'smosa', 'punjabi samosa', 'aloo samosa', 'street food'],
    defaultServingUnit: 'piece',
    defaultServingGrams: 90,
    notes: '1 medium crispy fried samosa stuffed with spiced potato and green peas.',
    ingredients: [
      { ingredientId: 'refined_wheat_flour', grams: 25 },
      { ingredientId: 'potato', grams: 45 },
      { ingredientId: 'green_peas', grams: 10 },
      { ingredientId: 'cooking_oil', grams: 11 },
      { ingredientId: 'salt_common', grams: 0.6 }
    ]
  },
  {
    id: 'pani_puri',
    name: 'Pani Puri / Golgappa (1 Plate — 6 Pieces)',
    category: 'Indian Street Food',
    aliases: ['pani puri', 'panipuri', 'golgappa', 'gol gappa', 'puchka', 'street food'],
    defaultServingUnit: 'plate (6 pcs)',
    defaultServingGrams: 180,
    notes: '6 crisp puris with potato-chana masala & sweet-mint pani.',
    ingredients: [
      { ingredientId: 'suji_semolina', grams: 22 },
      { ingredientId: 'refined_wheat_flour', grams: 8 },
      { ingredientId: 'cooking_oil', grams: 6 },
      { ingredientId: 'potato', grams: 40 },
      { ingredientId: 'chana_raw', grams: 10 },
      { ingredientId: 'sugar', grams: 3 },
      { ingredientId: 'salt_common', grams: 0.8 }
    ]
  },
  {
    id: 'bhel_puri',
    name: 'Bhel Puri (Mumbai Chaat)',
    category: 'Indian Street Food',
    aliases: ['bhel puri', 'bhelpuri', 'bhel', 'chaat', 'street food'],
    defaultServingUnit: 'plate',
    defaultServingGrams: 150,
    notes: '1 plate puffed rice tossed with sev, onion, tomato, potato, peanuts & chutney.',
    ingredients: [
      { ingredientId: 'puffed_rice_kurmura', grams: 30 },
      { ingredientId: 'besan_chickpea_flour', grams: 12 },
      { ingredientId: 'onion', grams: 25 },
      { ingredientId: 'tomato', grams: 25 },
      { ingredientId: 'potato', grams: 25 },
      { ingredientId: 'peanuts', grams: 8 },
      { ingredientId: 'cooking_oil', grams: 3 },
      { ingredientId: 'sugar', grams: 4 },
      { ingredientId: 'salt_common', grams: 0.7 }
    ]
  },
  {
    id: 'sev_puri',
    name: 'Sev Puri (1 Plate — 6 Pieces)',
    category: 'Indian Street Food',
    aliases: ['sev puri', 'sevpuri', 'chaat', 'street food'],
    defaultServingUnit: 'plate (6 pcs)',
    defaultServingGrams: 160,
    notes: '6 papdis topped with potato, onion, tomato, sev & sweet chutney.',
    ingredients: [
      { ingredientId: 'refined_wheat_flour', grams: 22 },
      { ingredientId: 'besan_chickpea_flour', grams: 15 },
      { ingredientId: 'cooking_oil', grams: 12 },
      { ingredientId: 'potato', grams: 45 },
      { ingredientId: 'onion', grams: 20 },
      { ingredientId: 'tomato', grams: 20 },
      { ingredientId: 'sugar', grams: 4 },
      { ingredientId: 'salt_common', grams: 0.7 }
    ]
  },
  {
    id: 'pav_bhaji',
    name: 'Pav Bhaji (2 Butter Pav + 1 Bowl Bhaji)',
    category: 'Indian Street Food',
    aliases: ['pav bhaji', 'pavbhaji', 'bhaji pav', 'street food'],
    defaultServingUnit: 'plate',
    defaultServingGrams: 320,
    notes: '2 toasted ladi pav with spiced mashed vegetable bhaji & butter/ghee.',
    ingredients: [
      { ingredientId: 'white_bread_pav', grams: 90 },
      { ingredientId: 'potato', grams: 80 },
      { ingredientId: 'cauliflower', grams: 45 },
      { ingredientId: 'green_peas', grams: 30 },
      { ingredientId: 'tomato', grams: 50 },
      { ingredientId: 'onion', grams: 30 },
      { ingredientId: 'ghee', grams: 12 },
      { ingredientId: 'salt_common', grams: 1.2 }
    ]
  },
  {
    id: 'khaman_dhokla',
    name: 'Khaman Dhokla (2 Pieces)',
    category: 'Indian Street Food',
    aliases: ['dhokla', 'khaman', 'khaman dhokla', 'besan dhokla'],
    defaultServingUnit: 'plate (2 pcs)',
    defaultServingGrams: 100,
    notes: '2 steamed spongy besan dhokla pieces with light oil tempering.',
    ingredients: [
      { ingredientId: 'besan_chickpea_flour', grams: 35 },
      { ingredientId: 'curd_dahi', grams: 15 },
      { ingredientId: 'sugar', grams: 4 },
      { ingredientId: 'cooking_oil', grams: 3 },
      { ingredientId: 'salt_common', grams: 0.7 }
    ]
  },
  {
    id: 'medu_vada',
    name: 'Medu Vada (2 Pieces)',
    category: 'Indian Street Food',
    aliases: ['medu vada', 'urad vada', 'vada', 'mendu vada'],
    defaultServingUnit: 'plate (2 pcs)',
    defaultServingGrams: 100,
    notes: '2 crispy fried urad dal medu vadas.',
    ingredients: [
      { ingredientId: 'urad_dal_raw', grams: 35 },
      { ingredientId: 'onion', grams: 10 },
      { ingredientId: 'cooking_oil', grams: 11 },
      { ingredientId: 'salt_common', grams: 0.7 }
    ]
  },
  {
    id: 'almonds_serving',
    name: 'Almonds / Badam (10 Pieces)',
    category: 'Dry Fruits & Nuts',
    aliases: ['almonds', 'almond', 'badam', 'dry fruit', 'dry fruits', 'nuts'],
    defaultServingUnit: 'serving (10 pcs)',
    defaultServingGrams: 12,
    notes: '10 whole almonds (~12g).',
    ingredients: [{ ingredientId: 'almonds', grams: 12 }]
  },
  {
    id: 'walnuts_serving',
    name: 'Walnuts / Akhrot (4 Halves)',
    category: 'Dry Fruits & Nuts',
    aliases: ['walnuts', 'walnut', 'akhrot', 'dry fruit', 'dry fruits', 'nuts'],
    defaultServingUnit: 'serving (4 halves)',
    defaultServingGrams: 15,
    notes: '4 walnut halves (~15g), rich in omega-3 fats.',
    ingredients: [{ ingredientId: 'walnuts', grams: 15 }]
  },
  {
    id: 'cashews_serving',
    name: 'Cashews / Kaju (10 Pieces)',
    category: 'Dry Fruits & Nuts',
    aliases: ['cashews', 'cashew', 'kaju', 'dry fruit', 'dry fruits', 'nuts'],
    defaultServingUnit: 'serving (10 pcs)',
    defaultServingGrams: 15,
    notes: '10 whole cashew nuts (~15g).',
    ingredients: [{ ingredientId: 'cashews', grams: 15 }]
  },
  {
    id: 'pistachios_serving',
    name: 'Pistachios / Pista (15 Kernels)',
    category: 'Dry Fruits & Nuts',
    aliases: ['pistachios', 'pistachio', 'pista', 'dry fruit', 'dry fruits', 'nuts'],
    defaultServingUnit: 'serving (15 pcs)',
    defaultServingGrams: 15,
    notes: '15 shelled pistachio kernels (~15g).',
    ingredients: [{ ingredientId: 'pistachios', grams: 15 }]
  },
  {
    id: 'raisins_serving',
    name: 'Raisins / Kishmish / Manuka (1 Tbsp)',
    category: 'Dry Fruits & Nuts',
    aliases: ['raisins', 'raisin', 'kishmish', 'manuka', 'dry fruit', 'dry fruits'],
    defaultServingUnit: 'tbsp',
    defaultServingGrams: 15,
    notes: '1 tablespoon dried raisins (~15g).',
    ingredients: [{ ingredientId: 'raisins', grams: 15 }]
  },
  {
    id: 'dates_serving',
    name: 'Dates / Khajoor (2 Pieces)',
    category: 'Dry Fruits & Nuts',
    aliases: ['dates', 'date', 'khajoor', 'khajur', 'dry fruit', 'dry fruits'],
    defaultServingUnit: 'serving (2 pcs)',
    defaultServingGrams: 18,
    notes: '2 seedless dates (~18g).',
    ingredients: [{ ingredientId: 'dates_dry', grams: 18 }]
  },
  {
    id: 'figs_serving',
    name: 'Dried Figs / Anjeer (2 Pieces)',
    category: 'Dry Fruits & Nuts',
    aliases: ['figs', 'fig', 'anjeer', 'dry fruit', 'dry fruits'],
    defaultServingUnit: 'serving (2 pcs)',
    defaultServingGrams: 20,
    notes: '2 dried figs / anjeer (~20g), high in fibre & calcium.',
    ingredients: [{ ingredientId: 'figs_dry', grams: 20 }]
  },
  {
    id: 'roasted_peanuts_serving',
    name: 'Roasted Peanuts (Singdana / Moongphali)',
    category: 'Dry Fruits & Nuts',
    aliases: ['peanuts', 'peanut', 'singdana', 'moongphali', 'groundnut', 'nuts'],
    defaultServingUnit: 'handful',
    defaultServingGrams: 25,
    notes: '1 small handful roasted peanuts (~25g).',
    ingredients: [{ ingredientId: 'peanuts', grams: 25 }]
  }
]
