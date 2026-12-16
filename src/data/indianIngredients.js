/**
 * Verified per-100g nutrition values for common Indian cooking ingredients.
 * Sources:
 *  - IFCT 2017: Indian Food Composition Tables (NIN - ICMR)
 *  - USDA FDC: USDA FoodData Central Reference
 *
 * Units per 100g:
 *  calories (kcal), protein (g), carbs (g), fat (g), fibre (g), sugar (g),
 *  sodium (mg), calcium (mg), iron (mg), vitaminC (mg), potassium (mg)
 */
export const INDIAN_INGREDIENTS = {
  whole_wheat_atta: {
    id: 'whole_wheat_atta',
    name: 'Whole Wheat Flour (Atta)',
    source: 'IFCT 2017 (NIN)',
    per100g: {
      calories: 320,
      protein: 10.6,
      carbs: 64.2,
      fat: 1.5,
      fibre: 11.2,
      sugar: 1.4,
      sodium: 2,
      calcium: 31,
      iron: 4.1,
      vitaminC: 0,
      potassium: 315
    }
  },
  rice_raw: {
    id: 'rice_raw',
    name: 'White Rice (Raw Milled)',
    source: 'IFCT 2017 (NIN)',
    per100g: {
      calories: 356,
      protein: 7.9,
      carbs: 78.2,
      fat: 0.5,
      fibre: 2.8,
      sugar: 0.2,
      sodium: 2,
      calcium: 7.5,
      iron: 0.65,
      vitaminC: 0,
      potassium: 108
    }
  },
  poha_flattened_rice: {
    id: 'poha_flattened_rice',
    name: 'Flattened Rice (Poha)',
    source: 'IFCT 2017 (NIN)',
    per100g: {
      calories: 353,
      protein: 7.4,
      carbs: 77.3,
      fat: 1.1,
      fibre: 3.4,
      sugar: 0.4,
      sodium: 10,
      calcium: 20,
      iron: 4.5,
      vitaminC: 0,
      potassium: 140
    }
  },
  suji_semolina: {
    id: 'suji_semolina',
    name: 'Semolina (Suji / Rava)',
    source: 'USDA FDC',
    per100g: {
      calories: 360,
      protein: 12.7,
      carbs: 72.8,
      fat: 1.1,
      fibre: 3.9,
      sugar: 0.8,
      sodium: 1,
      calcium: 17,
      iron: 1.2,
      vitaminC: 0,
      potassium: 186
    }
  },
  besan_chickpea_flour: {
    id: 'besan_chickpea_flour',
    name: 'Chickpea Flour (Besan)',
    source: 'IFCT 2017 (NIN)',
    per100g: {
      calories: 344,
      protein: 20.8,
      carbs: 51.8,
      fat: 5.6,
      fibre: 10.8,
      sugar: 2.6,
      sodium: 24,
      calcium: 45,
      iron: 4.8,
      vitaminC: 0,
      potassium: 720
    }
  },
  toor_dal_raw: {
    id: 'toor_dal_raw',
    name: 'Red Gram Split (Toor / Arhar Dal, Raw)',
    source: 'IFCT 2017 (NIN)',
    per100g: {
      calories: 330,
      protein: 21.7,
      carbs: 55.2,
      fat: 1.6,
      fibre: 9.1,
      sugar: 2.8,
      sodium: 18,
      calcium: 71,
      iron: 3.9,
      vitaminC: 0,
      potassium: 1201
    }
  },
  moong_dal_raw: {
    id: 'moong_dal_raw',
    name: 'Green Gram Split (Moong Dal, Raw)',
    source: 'IFCT 2017 (NIN)',
    per100g: {
      calories: 325,
      protein: 23.9,
      carbs: 52.6,
      fat: 1.4,
      fibre: 9.4,
      sugar: 2.1,
      sodium: 16,
      calcium: 43,
      iron: 3.9,
      vitaminC: 0,
      potassium: 1150
    }
  },
  masoor_dal_raw: {
    id: 'masoor_dal_raw',
    name: 'Red Lentil (Masoor Dal, Raw)',
    source: 'IFCT 2017 (NIN)',
    per100g: {
      calories: 322,
      protein: 24.4,
      carbs: 52.5,
      fat: 0.7,
      fibre: 10.4,
      sugar: 1.9,
      sodium: 14,
      calcium: 41,
      iron: 7.1,
      vitaminC: 0,
      potassium: 840
    }
  },
  rajma_raw: {
    id: 'rajma_raw',
    name: 'Red Kidney Beans (Rajma, Raw)',
    source: 'IFCT 2017 (NIN)',
    per100g: {
      calories: 299,
      protein: 19.9,
      carbs: 48.6,
      fat: 1.8,
      fibre: 16.5,
      sugar: 2.2,
      sodium: 12,
      calcium: 126,
      iron: 6.1,
      vitaminC: 0,
      potassium: 1320
    }
  },
  chana_raw: {
    id: 'chana_raw',
    name: 'Chickpeas / Kabuli Chana (Raw)',
    source: 'IFCT 2017 (NIN)',
    per100g: {
      calories: 324,
      protein: 18.8,
      carbs: 48.8,
      fat: 5.1,
      fibre: 15.2,
      sugar: 3.1,
      sodium: 24,
      calcium: 150,
      iron: 6.0,
      vitaminC: 0,
      potassium: 875
    }
  },
  sponge_gourd: {
    id: 'sponge_gourd',
    name: 'Sponge Gourd / Ridge Gourd (Turai / Gilka)',
    source: 'IFCT 2017 (NIN)',
    per100g: {
      calories: 17,
      protein: 1.0,
      carbs: 2.9,
      fat: 0.1,
      fibre: 1.8,
      sugar: 1.5,
      sodium: 4,
      calcium: 18,
      iron: 0.4,
      vitaminC: 5.3,
      potassium: 130
    }
  },
  bottle_gourd: {
    id: 'bottle_gourd',
    name: 'Bottle Gourd (Lauki / Dudhi)',
    source: 'IFCT 2017 (NIN)',
    per100g: {
      calories: 11,
      protein: 0.5,
      carbs: 1.7,
      fat: 0.1,
      fibre: 2.1,
      sugar: 1.1,
      sodium: 2,
      calcium: 15,
      iron: 0.3,
      vitaminC: 4.5,
      potassium: 124
    }
  },
  okra_bhindi: {
    id: 'okra_bhindi',
    name: 'Okra / Ladies Finger (Bhindi)',
    source: 'IFCT 2017 (NIN)',
    per100g: {
      calories: 27,
      protein: 2.1,
      carbs: 3.6,
      fat: 0.2,
      fibre: 4.1,
      sugar: 1.5,
      sodium: 7,
      calcium: 86,
      iron: 0.8,
      vitaminC: 22.5,
      potassium: 270
    }
  },
  spinach_palak: {
    id: 'spinach_palak',
    name: 'Spinach (Palak)',
    source: 'IFCT 2017 (NIN)',
    per100g: {
      calories: 24,
      protein: 2.1,
      carbs: 2.1,
      fat: 0.6,
      fibre: 2.4,
      sugar: 0.4,
      sodium: 42,
      calcium: 82,
      iron: 2.9,
      vitaminC: 30.3,
      potassium: 460
    }
  },
  potato: {
    id: 'potato',
    name: 'Potato (Aloo)',
    source: 'IFCT 2017 (NIN)',
    per100g: {
      calories: 70,
      protein: 1.5,
      carbs: 14.9,
      fat: 0.2,
      fibre: 1.7,
      sugar: 0.8,
      sodium: 4,
      calcium: 9.5,
      iron: 0.5,
      vitaminC: 23.0,
      potassium: 390
    }
  },
  cauliflower: {
    id: 'cauliflower',
    name: 'Cauliflower (Phool Gobhi)',
    source: 'IFCT 2017 (NIN)',
    per100g: {
      calories: 23,
      protein: 2.1,
      carbs: 2.0,
      fat: 0.4,
      fibre: 3.7,
      sugar: 1.6,
      sodium: 20,
      calcium: 25,
      iron: 0.9,
      vitaminC: 47.0,
      potassium: 300
    }
  },
  onion: {
    id: 'onion',
    name: 'Onion (Pyaaz)',
    source: 'IFCT 2017 (NIN)',
    per100g: {
      calories: 48,
      protein: 1.5,
      carbs: 9.6,
      fat: 0.2,
      fibre: 2.4,
      sugar: 4.5,
      sodium: 6,
      calcium: 20,
      iron: 0.4,
      vitaminC: 7.4,
      potassium: 162
    }
  },
  tomato: {
    id: 'tomato',
    name: 'Tomato (Tamatar)',
    source: 'IFCT 2017 (NIN)',
    per100g: {
      calories: 19,
      protein: 0.9,
      carbs: 2.7,
      fat: 0.4,
      fibre: 1.6,
      sugar: 2.4,
      sodium: 9,
      calcium: 10,
      iron: 0.3,
      vitaminC: 25.3,
      potassium: 204
    }
  },
  green_peas: {
    id: 'green_peas',
    name: 'Green Peas (Matar)',
    source: 'IFCT 2017 (NIN)',
    per100g: {
      calories: 81,
      protein: 7.2,
      carbs: 11.9,
      fat: 0.1,
      fibre: 6.3,
      sugar: 4.9,
      sodium: 4,
      calcium: 28,
      iron: 1.5,
      vitaminC: 38.4,
      potassium: 244
    }
  },
  paneer: {
    id: 'paneer',
    name: 'Paneer (Indian Cottage Cheese)',
    source: 'IFCT 2017 (NIN)',
    per100g: {
      calories: 258,
      protein: 18.9,
      carbs: 12.4,
      fat: 14.8,
      fibre: 0,
      sugar: 2.5,
      sodium: 25,
      calcium: 476,
      iron: 0.2,
      vitaminC: 0,
      potassium: 120
    }
  },
  curd_dahi: {
    id: 'curd_dahi',
    name: 'Plain Curd / Yogurt (Dahi)',
    source: 'USDA FDC',
    per100g: {
      calories: 61,
      protein: 3.5,
      carbs: 4.7,
      fat: 3.3,
      fibre: 0,
      sugar: 4.7,
      sodium: 46,
      calcium: 121,
      iron: 0.1,
      vitaminC: 0.5,
      potassium: 155
    }
  },
  milk_toned: {
    id: 'milk_toned',
    name: 'Milk (Toned / 3% Fat)',
    source: 'IFCT 2017 (NIN)',
    per100g: {
      calories: 58,
      protein: 3.2,
      carbs: 4.8,
      fat: 3.0,
      fibre: 0,
      sugar: 4.8,
      sodium: 44,
      calcium: 118,
      iron: 0.1,
      vitaminC: 1.0,
      potassium: 145
    }
  },
  ghee: {
    id: 'ghee',
    name: 'Clarified Butter (Ghee)',
    source: 'USDA FDC',
    per100g: {
      calories: 900,
      protein: 0,
      carbs: 0,
      fat: 99.5,
      fibre: 0,
      sugar: 0,
      sodium: 0,
      calcium: 0,
      iron: 0,
      vitaminC: 0,
      potassium: 0
    }
  },
  cooking_oil: {
    id: 'cooking_oil',
    name: 'Cooking Oil (Groundnut / Mustard / Sunflower)',
    source: 'USDA FDC',
    per100g: {
      calories: 884,
      protein: 0,
      carbs: 0,
      fat: 100,
      fibre: 0,
      sugar: 0,
      sodium: 0,
      calcium: 0,
      iron: 0,
      vitaminC: 0,
      potassium: 0
    }
  },
  sugar: {
    id: 'sugar',
    name: 'Cane Sugar',
    source: 'USDA FDC',
    per100g: {
      calories: 387,
      protein: 0,
      carbs: 99.9,
      fat: 0,
      fibre: 0,
      sugar: 99.8,
      sodium: 1,
      calcium: 1,
      iron: 0,
      vitaminC: 0,
      potassium: 2
    }
  },
  peanuts: {
    id: 'peanuts',
    name: 'Peanuts (Moongphali)',
    source: 'IFCT 2017 (NIN)',
    per100g: {
      calories: 520,
      protein: 23.7,
      carbs: 17.3,
      fat: 39.6,
      fibre: 10.4,
      sugar: 4.1,
      sodium: 12,
      calcium: 54,
      iron: 3.4,
      vitaminC: 0,
      potassium: 680
    }
  },
  egg_whole: {
    id: 'egg_whole',
    name: 'Whole Egg (Boiled / Raw)',
    source: 'USDA FDC',
    per100g: {
      calories: 143,
      protein: 12.6,
      carbs: 0.7,
      fat: 9.5,
      fibre: 0,
      sugar: 0.4,
      sodium: 142,
      calcium: 56,
      iron: 1.8,
      vitaminC: 0,
      potassium: 138
    }
  },
  chicken_breast: {
    id: 'chicken_breast',
    name: 'Chicken Breast (Skinless, Raw)',
    source: 'USDA FDC',
    per100g: {
      calories: 120,
      protein: 22.5,
      carbs: 0,
      fat: 2.6,
      fibre: 0,
      sugar: 0,
      sodium: 45,
      calcium: 5,
      iron: 0.4,
      vitaminC: 0,
      potassium: 334
    }
  },
  urad_dal_raw: {
    id: 'urad_dal_raw',
    name: 'Black Gram Split (Urad Dal, Raw)',
    source: 'IFCT 2017 (NIN)',
    per100g: {
      calories: 324,
      protein: 23.1,
      carbs: 51.0,
      fat: 1.6,
      fibre: 11.9,
      sugar: 1.8,
      sodium: 27,
      calcium: 55,
      iron: 4.7,
      vitaminC: 0,
      potassium: 1090
    }
  },
  salt_common: {
    id: 'salt_common',
    name: 'Table Salt (Namak)',
    source: 'USDA FDC',
    per100g: {
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
      fibre: 0,
      sugar: 0,
      sodium: 38758,
      calcium: 24,
      iron: 0.3,
      vitaminC: 0,
      potassium: 8
    }
  },
  banana_ripe: {
    id: 'banana_ripe',
    name: 'Banana (Ripe / Kela)',
    source: 'USDA FDC',
    per100g: {
      calories: 89,
      protein: 1.1,
      carbs: 22.8,
      fat: 0.3,
      fibre: 2.6,
      sugar: 12.2,
      sodium: 1,
      calcium: 5,
      iron: 0.3,
      vitaminC: 8.7,
      potassium: 358
    }
  },
  apple_fresh: {
    id: 'apple_fresh',
    name: 'Apple (With Skin / Seb)',
    source: 'USDA FDC',
    per100g: {
      calories: 52,
      protein: 0.3,
      carbs: 13.8,
      fat: 0.2,
      fibre: 2.4,
      sugar: 10.4,
      sodium: 1,
      calcium: 6,
      iron: 0.1,
      vitaminC: 4.6,
      potassium: 107
    }
  },
  mango_ripe: {
    id: 'mango_ripe',
    name: 'Mango (Ripe / Aam)',
    source: 'USDA FDC',
    per100g: {
      calories: 60,
      protein: 0.8,
      carbs: 15.0,
      fat: 0.4,
      fibre: 1.6,
      sugar: 13.7,
      sodium: 1,
      calcium: 11,
      iron: 0.2,
      vitaminC: 36.4,
      potassium: 168
    }
  },
  papaya_ripe: {
    id: 'papaya_ripe',
    name: 'Papaya (Ripe / Papita)',
    source: 'USDA FDC',
    per100g: {
      calories: 43,
      protein: 0.5,
      carbs: 10.8,
      fat: 0.3,
      fibre: 1.7,
      sugar: 7.8,
      sodium: 8,
      calcium: 20,
      iron: 0.3,
      vitaminC: 60.9,
      potassium: 182
    }
  },
  guava_fresh: {
    id: 'guava_fresh',
    name: 'Guava (Amrud)',
    source: 'USDA FDC',
    per100g: {
      calories: 68,
      protein: 2.6,
      carbs: 14.3,
      fat: 1.0,
      fibre: 5.4,
      sugar: 8.9,
      sodium: 2,
      calcium: 18,
      iron: 0.3,
      vitaminC: 228.3,
      potassium: 417
    }
  },
  pomegranate_arils: {
    id: 'pomegranate_arils',
    name: 'Pomegranate Seeds (Anar)',
    source: 'USDA FDC',
    per100g: {
      calories: 83,
      protein: 1.7,
      carbs: 18.7,
      fat: 1.2,
      fibre: 4.0,
      sugar: 13.7,
      sodium: 3,
      calcium: 10,
      iron: 0.3,
      vitaminC: 10.2,
      potassium: 236
    }
  },
  orange_fresh: {
    id: 'orange_fresh',
    name: 'Orange (Santra / Navel)',
    source: 'USDA FDC',
    per100g: {
      calories: 47,
      protein: 0.9,
      carbs: 11.8,
      fat: 0.1,
      fibre: 2.4,
      sugar: 9.4,
      sodium: 0,
      calcium: 40,
      iron: 0.1,
      vitaminC: 53.2,
      potassium: 181
    }
  },
  watermelon_fresh: {
    id: 'watermelon_fresh',
    name: 'Watermelon (Tarbooz)',
    source: 'USDA FDC',
    per100g: {
      calories: 30,
      protein: 0.6,
      carbs: 7.6,
      fat: 0.2,
      fibre: 0.4,
      sugar: 6.2,
      sodium: 1,
      calcium: 7,
      iron: 0.2,
      vitaminC: 8.1,
      potassium: 112
    }
  },
  grapes_fresh: {
    id: 'grapes_fresh',
    name: 'Grapes (Angoor)',
    source: 'USDA FDC',
    per100g: {
      calories: 69,
      protein: 0.7,
      carbs: 18.1,
      fat: 0.2,
      fibre: 0.9,
      sugar: 15.5,
      sodium: 2,
      calcium: 10,
      iron: 0.4,
      vitaminC: 3.2,
      potassium: 191
    }
  },
  avocado_raw: {
    id: 'avocado_raw',
    name: 'Avocado (Raw / Mashed)',
    source: 'USDA FDC',
    per100g: {
      calories: 160,
      protein: 2.0,
      carbs: 8.5,
      fat: 14.7,
      fibre: 6.7,
      sugar: 0.7,
      sodium: 7,
      calcium: 12,
      iron: 0.6,
      vitaminC: 10.0,
      potassium: 485
    }
  },
  whole_wheat_bread: {
    id: 'whole_wheat_bread',
    name: 'Whole Wheat Bread (Toast)',
    source: 'USDA FDC',
    per100g: {
      calories: 252,
      protein: 12.5,
      carbs: 42.7,
      fat: 3.5,
      fibre: 6.0,
      sugar: 4.3,
      sodium: 450,
      calcium: 161,
      iron: 2.5,
      vitaminC: 0,
      potassium: 254
    }
  },
  jowar_flour: {
    id: 'jowar_flour',
    name: 'Sorghum Flour (Jowar / Jwari Atta)',
    source: 'IFCT 2017 (NIN)',
    per100g: {
      calories: 334,
      protein: 10.0,
      carbs: 67.7,
      fat: 1.7,
      fibre: 10.2,
      sugar: 1.5,
      sodium: 4,
      calcium: 28,
      iron: 4.0,
      vitaminC: 0,
      potassium: 328
    }
  },
  bajra_flour: {
    id: 'bajra_flour',
    name: 'Pearl Millet Flour (Bajra / Bajri Atta)',
    source: 'IFCT 2017 (NIN)',
    per100g: {
      calories: 348,
      protein: 11.0,
      carbs: 61.8,
      fat: 5.4,
      fibre: 11.5,
      sugar: 1.4,
      sodium: 4,
      calcium: 27,
      iron: 6.4,
      vitaminC: 0,
      potassium: 365
    }
  },
  ragi_nagli_flour: {
    id: 'ragi_nagli_flour',
    name: 'Finger Millet Flour (Ragi / Nachni / Nagli)',
    source: 'IFCT 2017 (NIN)',
    per100g: {
      calories: 321,
      protein: 7.2,
      carbs: 66.8,
      fat: 1.9,
      fibre: 11.2,
      sugar: 1.2,
      sodium: 5,
      calcium: 364,
      iron: 4.6,
      vitaminC: 0,
      potassium: 443
    }
  },
  rice_flour: {
    id: 'rice_flour',
    name: 'White Rice Flour (Tandul Pith)',
    source: 'USDA FDC',
    per100g: {
      calories: 366,
      protein: 6.0,
      carbs: 80.1,
      fat: 1.4,
      fibre: 2.4,
      sugar: 0.1,
      sodium: 0,
      calcium: 10,
      iron: 0.4,
      vitaminC: 0,
      potassium: 76
    }
  },
  cucumber_fresh: {
    id: 'cucumber_fresh',
    name: 'Cucumber (Kakdi / Kheera)',
    source: 'USDA FDC',
    per100g: {
      calories: 15,
      protein: 0.7,
      carbs: 3.6,
      fat: 0.1,
      fibre: 0.5,
      sugar: 1.7,
      sodium: 2,
      calcium: 16,
      iron: 0.3,
      vitaminC: 2.8,
      potassium: 147
    }
  },
  beetroot_fresh: {
    id: 'beetroot_fresh',
    name: 'Beetroot (Beet / Chukandar)',
    source: 'USDA FDC',
    per100g: {
      calories: 43,
      protein: 1.6,
      carbs: 9.6,
      fat: 0.2,
      fibre: 2.8,
      sugar: 6.8,
      sodium: 78,
      calcium: 16,
      iron: 0.8,
      vitaminC: 4.9,
      potassium: 325
    }
  },
  carrot_fresh: {
    id: 'carrot_fresh',
    name: 'Carrot (Gajar)',
    source: 'USDA FDC',
    per100g: {
      calories: 41,
      protein: 0.9,
      carbs: 9.6,
      fat: 0.2,
      fibre: 2.8,
      sugar: 4.7,
      sodium: 69,
      calcium: 33,
      iron: 0.3,
      vitaminC: 5.9,
      potassium: 320
    }
  },
  cabbage_fresh: {
    id: 'cabbage_fresh',
    name: 'Cabbage (Patta Gobhi)',
    source: 'USDA FDC',
    per100g: {
      calories: 25,
      protein: 1.3,
      carbs: 5.8,
      fat: 0.1,
      fibre: 2.5,
      sugar: 3.2,
      sodium: 18,
      calcium: 40,
      iron: 0.5,
      vitaminC: 36.6,
      potassium: 170
    }
  },
  protein_powder_whey: {
    id: 'protein_powder_whey',
    name: 'Whey Protein Powder (Standard Scoop)',
    source: 'USDA FDC',
    per100g: {
      calories: 380,
      protein: 78.0,
      carbs: 7.5,
      fat: 4.5,
      fibre: 0,
      sugar: 4.0,
      sodium: 220,
      calcium: 450,
      iron: 0.8,
      vitaminC: 0,
      potassium: 520
    }
  },
  refined_wheat_flour: {
    id: 'refined_wheat_flour',
    name: 'Refined Wheat Flour (Maida)',
    source: 'IFCT 2017 (NIN)',
    per100g: {
      calories: 351,
      protein: 10.4,
      carbs: 74.3,
      fat: 0.8,
      fibre: 2.8,
      sugar: 0.3,
      sodium: 2,
      calcium: 18,
      iron: 1.8,
      vitaminC: 0,
      potassium: 120
    }
  },
  white_bread_pav: {
    id: 'white_bread_pav',
    name: 'Ladi Pav / White Bread Roll',
    source: 'USDA FDC',
    per100g: {
      calories: 266,
      protein: 8.9,
      carbs: 49.4,
      fat: 3.3,
      fibre: 2.7,
      sugar: 5.7,
      sodium: 490,
      calcium: 144,
      iron: 3.6,
      vitaminC: 0,
      potassium: 126
    }
  },
  puffed_rice_kurmura: {
    id: 'puffed_rice_kurmura',
    name: 'Puffed Rice (Kurmura / Murmura)',
    source: 'USDA FDC',
    per100g: {
      calories: 382,
      protein: 6.3,
      carbs: 85.4,
      fat: 0.5,
      fibre: 1.7,
      sugar: 0.4,
      sodium: 5,
      calcium: 10,
      iron: 1.2,
      vitaminC: 0,
      potassium: 112
    }
  },
  almonds: {
    id: 'almonds',
    name: 'Almonds (Badam)',
    source: 'IFCT 2017 (NIN)',
    per100g: {
      calories: 609,
      protein: 18.4,
      carbs: 3.0,
      fat: 58.5,
      fibre: 13.1,
      sugar: 3.9,
      sodium: 1,
      calcium: 228,
      iron: 4.6,
      vitaminC: 0,
      potassium: 699
    }
  },
  walnuts: {
    id: 'walnuts',
    name: 'Walnuts (Akhrot)',
    source: 'IFCT 2017 (NIN)',
    per100g: {
      calories: 671,
      protein: 14.9,
      carbs: 10.1,
      fat: 64.3,
      fibre: 5.4,
      sugar: 2.6,
      sodium: 2,
      calcium: 105,
      iron: 3.0,
      vitaminC: 1.3,
      potassium: 441
    }
  },
  cashews: {
    id: 'cashews',
    name: 'Cashew Nuts (Kaju)',
    source: 'IFCT 2017 (NIN)',
    per100g: {
      calories: 582,
      protein: 18.8,
      carbs: 25.5,
      fat: 45.2,
      fibre: 3.9,
      sugar: 5.9,
      sodium: 12,
      calcium: 34,
      iron: 5.9,
      vitaminC: 0,
      potassium: 632
    }
  },
  pistachios: {
    id: 'pistachios',
    name: 'Pistachios (Pista)',
    source: 'IFCT 2017 (NIN)',
    per100g: {
      calories: 539,
      protein: 19.3,
      carbs: 15.8,
      fat: 42.5,
      fibre: 10.6,
      sugar: 7.7,
      sodium: 6,
      calcium: 135,
      iron: 4.2,
      vitaminC: 5.6,
      potassium: 1025
    }
  },
  raisins: {
    id: 'raisins',
    name: 'Raisins (Kishmish / Manuka)',
    source: 'IFCT 2017 (NIN)',
    per100g: {
      calories: 305,
      protein: 2.6,
      carbs: 71.3,
      fat: 0.4,
      fibre: 3.9,
      sugar: 59.2,
      sodium: 11,
      calcium: 73,
      iron: 6.8,
      vitaminC: 2.3,
      potassium: 749
    }
  },
  dates_dry: {
    id: 'dates_dry',
    name: 'Dates (Khajoor)',
    source: 'IFCT 2017 (NIN)',
    per100g: {
      calories: 320,
      protein: 2.5,
      carbs: 74.9,
      fat: 0.4,
      fibre: 8.9,
      sugar: 63.4,
      sodium: 2,
      calcium: 74,
      iron: 4.8,
      vitaminC: 0,
      potassium: 696
    }
  },
  figs_dry: {
    id: 'figs_dry',
    name: 'Dried Figs (Anjeer)',
    source: 'USDA FDC',
    per100g: {
      calories: 249,
      protein: 3.3,
      carbs: 63.9,
      fat: 0.9,
      fibre: 9.8,
      sugar: 47.9,
      sodium: 10,
      calcium: 162,
      iron: 2.0,
      vitaminC: 1.2,
      potassium: 680
    }
  }
}

export const INGREDIENT_LIST = Object.values(INDIAN_INGREDIENTS)
