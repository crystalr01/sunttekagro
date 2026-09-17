const initialProducts = [
  // ─── BEGINNER FRIENDLY ───────────────────────────────────────────────────
  {
    id: 1,
    slug: 'peace-lily-plant',
    name: 'Peace Lily Plant',
    subtitle: 'Stunning air-purifying plant',
    price: 449,
    mrp: 599,
    rating: 4.82,
    reviews: 430,
    image: 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=400&h=400&fit=crop',
    category: 'beginner-friendly',
    tags: ['indoor', 'air-purifying', 'flowering', 'low-light'],
    badge: 'Bestseller',
    description: 'The Peace Lily is one of the most popular indoor plants, known for its beautiful white flowers and air-purifying properties. It thrives in low to medium light and is perfect for beginners.',
    careGuide: {
      water: 'Water once a week, allow soil to dry slightly between watering',
      light: 'Low to bright indirect light',
      temperature: '18-30°C',
      humidity: 'Moderate to high'
    },
    inStock: true,
    variants: [
      { id: 51199181684868, size: 'Small', height: '20-30 cm', price: 449 },
      { id: 51199181684869, size: 'Medium', height: '30-45 cm', price: 649 },
      { id: 51199181684870, size: 'Large', height: '45-60 cm', price: 899 }
    ]
  },
  {
    id: 2,
    slug: 'jade-plant-mini',
    name: 'Jade Mini Plant',
    subtitle: 'Easy-care lucky succulent',
    price: 249,
    mrp: 349,
    rating: 4.85,
    reviews: 405,
    image: 'https://images.unsplash.com/photo-1509423350716-97f9360b4e09?w=400&h=400&fit=crop',
    category: 'beginner-friendly',
    tags: ['indoor', 'succulent', 'lucky', 'low-maintenance'],
    badge: 'Lucky Plant',
    description: 'The Jade plant is a classic succulent known for bringing good luck and prosperity. Its thick, glossy leaves store water, making it incredibly low-maintenance and perfect for busy plant parents.',
    careGuide: {
      water: 'Water every 2 weeks, let soil dry completely',
      light: 'Bright indirect to direct sunlight',
      temperature: '15-30°C',
      humidity: 'Low'
    },
    inStock: true,
    variants: [
      { id: 51199089737860, size: 'Mini', height: '10-15 cm', price: 249 },
      { id: 51199089737861, size: 'Small', height: '15-25 cm', price: 399 }
    ]
  },
  {
    id: 3,
    slug: 'money-plant-golden',
    name: 'Money Plant Golden',
    subtitle: 'Golden plant, attracts luck',
    price: 199,
    mrp: 299,
    rating: 4.9,
    reviews: 288,
    image: 'https://images.unsplash.com/photo-1620127682229-33388276e540?w=400&h=400&fit=crop',
    category: 'beginner-friendly',
    tags: ['indoor', 'trailing', 'lucky', 'air-purifying'],
    badge: 'Most Popular',
    description: 'The Golden Money Plant (Epipremnum aureum) is one of the most popular houseplants in India. Its golden-yellow variegated leaves are believed to bring prosperity and good fortune.',
    careGuide: {
      water: 'Water when top inch of soil is dry',
      light: 'Low to bright indirect light',
      temperature: '15-30°C',
      humidity: 'Moderate'
    },
    inStock: true,
    variants: [
      { id: 51200227016836, size: 'Small', height: '15-20 cm', price: 199 },
      { id: 51200227016837, size: 'Medium with Moss Stick', height: '30-45 cm', price: 399 }
    ]
  },
  {
    id: 4,
    slug: 'snake-plant-golden-hahnii',
    name: 'Snake Plant - Golden Hahnii',
    subtitle: 'Compact, easy to care, air-purifying',
    price: 349,
    mrp: 499,
    rating: 4.85,
    reviews: 181,
    image: 'https://images.unsplash.com/photo-1599598425947-5202edd56fde?w=400&h=400&fit=crop',
    category: 'beginner-friendly',
    tags: ['indoor', 'air-purifying', 'low-light', 'succulent'],
    badge: 'Air Purifier',
    description: 'The Snake Plant Golden Hahnii is a compact, dwarf variety of the popular Snake Plant. Known for its ability to purify air and survive in low light conditions, it\'s perfect for offices and bedrooms.',
    careGuide: {
      water: 'Water every 2-6 weeks depending on season',
      light: 'Low to bright indirect light',
      temperature: '15-35°C',
      humidity: 'Low to moderate'
    },
    inStock: true,
    variants: [
      { id: 51200186220676, size: 'Small', height: '15-20 cm', price: 349 },
      { id: 51200186220677, size: 'Medium', height: '25-35 cm', price: 549 }
    ]
  },
  {
    id: 5,
    slug: 'bamboo-palm-plant',
    name: 'Bamboo Palm Plant',
    subtitle: 'Subtropical, air-purifying palm',
    price: 599,
    mrp: 799,
    rating: 4.82,
    reviews: 187,
    image: 'https://images.unsplash.com/photo-1502780402662-acc01917ca96?w=400&h=400&fit=crop',
    category: 'beginner-friendly',
    tags: ['indoor', 'air-purifying', 'tropical', 'large'],
    badge: null,
    description: 'The Bamboo Palm is a graceful tropical plant known for its lush, feathery fronds. An excellent air purifier, it adds a tropical feel to any room.',
    careGuide: {
      water: 'Keep soil moist, water 2-3 times a week',
      light: 'Bright indirect light',
      temperature: '18-28°C',
      humidity: 'Moderate to high'
    },
    inStock: true,
    variants: [
      { id: 41577523413124, size: 'Medium', height: '40-60 cm', price: 599 },
      { id: 41577523413125, size: 'Large', height: '70-90 cm', price: 999 }
    ]
  },
  {
    id: 6,
    slug: 'chlorophytum-spider-plant',
    name: 'Chlorophytum Spider Plant',
    subtitle: 'Easy-grow air purifier',
    price: 199,
    mrp: 299,
    rating: 4.73,
    reviews: 187,
    image: 'https://images.unsplash.com/photo-1545241047-6083a3684587?w=400&h=400&fit=crop',
    category: 'beginner-friendly',
    tags: ['indoor', 'air-purifying', 'hanging', 'pet-friendly'],
    badge: 'Pet Friendly',
    description: 'Spider Plant is one of the most adaptable and easy-to-grow houseplants. Perfect for hanging baskets, it produces cheerful white flowers and baby plants (spiderettes).',
    careGuide: {
      water: 'Water when top inch of soil is dry',
      light: 'Indirect to moderate light',
      temperature: '13-27°C',
      humidity: 'Moderate'
    },
    inStock: true,
    variants: [
      { id: 51200165740676, size: 'Small', height: '15-25 cm', price: 199 }
    ]
  },
  {
    id: 7,
    slug: 'fittonia-green-plant',
    name: 'Fittonia Green Plant (Nerve Plant)',
    subtitle: 'Veined leaves, tabletop charm',
    price: 179,
    mrp: 249,
    rating: 4.82,
    reviews: 314,
    image: 'https://images.unsplash.com/photo-1598880513707-c4d8c8c3f1c5?w=400&h=400&fit=crop',
    category: 'beginner-friendly',
    tags: ['indoor', 'tabletop', 'colorful', 'small'],
    badge: null,
    description: 'Fittonia, also known as Nerve Plant, is loved for its striking foliage with intricate white or red veins. A compact, tabletop plant that loves humidity.',
    careGuide: {
      water: 'Keep soil consistently moist',
      light: 'Low to medium indirect light',
      temperature: '18-26°C',
      humidity: 'High'
    },
    inStock: true,
    variants: [
      { id: 41371866529924, size: 'Small', height: '10-15 cm', price: 179 }
    ]
  },
  {
    id: 8,
    slug: 'zz-plant-medium',
    name: 'ZZ Plant',
    subtitle: 'Low-maintenance, beginner-friendly plant',
    price: 399,
    mrp: 549,
    rating: 4.78,
    reviews: 183,
    image: 'https://images.unsplash.com/photo-1545241047-6083a3684587?w=400&h=400&fit=crop',
    category: 'beginner-friendly',
    tags: ['indoor', 'low-light', 'low-maintenance', 'air-purifying'],
    badge: 'Low Maintenance',
    description: 'The ZZ Plant (Zamioculcas zamiifolia) is practically indestructible. With its glossy, dark green leaves and tolerance for neglect, it\'s the perfect plant for busy people.',
    careGuide: {
      water: 'Water every 2-3 weeks',
      light: 'Low to bright indirect light',
      temperature: '15-35°C',
      humidity: 'Low to moderate'
    },
    inStock: true,
    variants: [
      { id: 41163017945220, size: 'Small', height: '20-30 cm', price: 399 },
      { id: 41163017945221, size: 'Medium', height: '35-50 cm', price: 649 }
    ]
  },

  // ─── MOST LOVED ──────────────────────────────────────────────────────────
  {
    id: 9,
    slug: 'money-plant-variegated',
    name: 'Money Plant Variegated',
    subtitle: 'Variegated leaves attract luck',
    price: 249,
    mrp: 349,
    rating: 4.85,
    reviews: 99,
    image: 'https://images.unsplash.com/photo-1512428559087-560fa5ceab42?w=400&h=400&fit=crop',
    category: 'most-loved',
    tags: ['indoor', 'trailing', 'variegated', 'lucky'],
    badge: null,
    description: 'The Variegated Money Plant features stunning green and white marbled leaves, adding a touch of elegance while attracting good luck and fortune to your home.',
    careGuide: {
      water: 'Water when top soil dries',
      light: 'Medium to bright indirect light',
      temperature: '15-30°C',
      humidity: 'Moderate'
    },
    inStock: true,
    variants: [
      { id: 41412899405956, size: 'Small', height: '15-20 cm', price: 249 }
    ]
  },
  {
    id: 10,
    slug: 'anthurium-red-plant',
    name: 'Anthurium Red Plant',
    subtitle: 'Long-lasting indoor plant',
    price: 549,
    mrp: 749,
    rating: 4.82,
    reviews: 104,
    image: 'https://images.unsplash.com/photo-1600411833196-7c1f6b1a8b90?w=400&h=400&fit=crop',
    category: 'most-loved',
    tags: ['indoor', 'flowering', 'tropical', 'gifting'],
    badge: 'Favourite',
    description: 'A stunning indoor plant with bright red, waxy flowers (spathes) that bloom year-round.',
    careGuide: {
      water: 'Water every 1-2 weeks',
      light: 'Bright indirect light',
      temperature: '20-30°C',
      humidity: 'High'
    },
    inStock: true,
    variants: [
      { id: 41599908806788, size: 'Small', height: '25-35 cm', price: 549 },
      { id: 41599908806789, size: 'Medium', height: '40-55 cm', price: 799 }
    ]
  },
  {
    id: 11,
    slug: 'aglaonema-pink-beauty-plant',
    name: 'Aglaonema Pink Beauty Plant',
    subtitle: 'Pink-patterned tropical stunner',
    price: 499,
    mrp: 699,
    rating: 4.91,
    reviews: 64,
    image: 'https://images.unsplash.com/photo-1585664811087-47f65abbad64?w=400&h=400&fit=crop',
    category: 'most-loved',
    tags: ['indoor', 'colorful', 'tropical', 'low-light'],
    badge: 'Top Rated',
    description: 'Aglaonema Pink Beauty is a showstopping houseplant with vibrant pink and green patterned leaves. Tolerates low light and is incredibly easy to care for.',
    careGuide: {
      water: 'Water when top inch of soil dries',
      light: 'Low to medium indirect light',
      temperature: '18-30°C',
      humidity: 'Moderate'
    },
    inStock: true,
    variants: [
      { id: 41391924019332, size: 'Medium', height: '30-45 cm', price: 499 }
    ]
  },
  {
    id: 12,
    slug: 'areca-palm-plant-xl',
    name: 'Areca Palm Plant XL',
    subtitle: 'Tropical plant, purifies air',
    price: 1499,
    mrp: 1999,
    rating: 4.9,
    reviews: 29,
    image: 'https://images.unsplash.com/photo-1502780402662-acc01917ca96?w=400&h=400&fit=crop',
    category: 'most-loved',
    tags: ['indoor', 'air-purifying', 'tropical', 'xl', 'statement'],
    badge: 'XL Statement',
    description: 'The Areca Palm XL is a majestic tropical palm that instantly transforms any space. Known for its excellent air-purifying properties and lush, feathery fronds.',
    careGuide: {
      water: 'Water 2-3 times a week',
      light: 'Bright indirect light',
      temperature: '18-28°C',
      humidity: 'Moderate to high'
    },
    inStock: true,
    variants: [
      { id: 51234567890, size: 'XL', height: '90-120 cm', price: 1499 }
    ]
  },

  // ─── NEW ARRIVALS ─────────────────────────────────────────────────────────
  {
    id: 13,
    slug: 'lotus-lucky-bamboo-3-sticks',
    name: 'Lotus Bamboo Plant 3 Sticks',
    subtitle: 'Plant of luck and harmony',
    price: 299,
    mrp: 399,
    rating: 5.0,
    reviews: 11,
    image: 'https://images.unsplash.com/photo-1487530811015-780780169ed8?w=400&h=400&fit=crop',
    category: 'new-arrivals',
    tags: ['indoor', 'lucky', 'bamboo', 'gifting'],
    badge: 'New',
    description: 'The Lotus Lucky Bamboo 3 Sticks is a symbol of luck, prosperity, and positive energy. Grown in water, it\'s perfect for desks and as a gift.',
    careGuide: {
      water: 'Keep roots submerged in clean water, change weekly',
      light: 'Indirect to low light',
      temperature: '15-28°C',
      humidity: 'Moderate'
    },
    inStock: true,
    variants: [
      { id: 41901765001348, size: 'Standard', height: '20-30 cm', price: 299 }
    ]
  },
  {
    id: 14,
    slug: 'heart-hoya-plant',
    name: 'Heart Hoya Plant',
    subtitle: 'Charming, heart-shaped leaf',
    price: 349,
    mrp: 449,
    rating: 4.55,
    reviews: 22,
    image: 'https://images.unsplash.com/photo-1459156212016-c812468e2115?w=400&h=400&fit=crop',
    category: 'new-arrivals',
    tags: ['indoor', 'succulent', 'gifting', 'unique'],
    badge: 'Special',
    description: 'A lovely succulent that grows in the shape of a perfect heart. An ideal gift for loved ones.',
    careGuide: {
      water: 'Water sparingly, every 2-3 weeks',
      light: 'Bright indirect light',
      temperature: '15-30°C',
      humidity: 'Low to moderate'
    },
    inStock: true,
    variants: [
      { id: 41409155006596, size: 'Mini', height: '8-12 cm', price: 349 }
    ]
  },
  {
    id: 15,
    slug: 'lemon-plant',
    name: 'Lemon Plant with Grow Bag',
    subtitle: 'Grow fresh lemons at home',
    price: 599,
    mrp: 799,
    rating: 4.7,
    reviews: 45,
    image: 'https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?w=400&h=400&fit=crop',
    category: 'new-arrivals',
    tags: ['fruit', 'outdoor', 'edible', 'grow-bag'],
    badge: 'Fruit Plant',
    description: 'Grow your own fresh lemons at home with this easy-to-grow lemon plant. Comes with a premium grow bag and care guide.',
    careGuide: {
      water: 'Water every 2-3 days',
      light: 'Full sun (6+ hours)',
      temperature: '20-35°C',
      humidity: 'Moderate'
    },
    inStock: true,
    variants: [
      { id: 41567890123, size: 'Small Plant', height: '20-30 cm', price: 599 }
    ]
  },
  {
    id: 16,
    slug: 'guava-plant',
    name: 'Guava Plant with Grow Bag',
    subtitle: 'Grow fresh guavas at home',
    price: 649,
    mrp: 849,
    rating: 4.6,
    reviews: 38,
    image: 'https://images.unsplash.com/photo-1536511132770-e5058c7e8c46?w=400&h=400&fit=crop',
    category: 'new-arrivals',
    tags: ['fruit', 'outdoor', 'edible', 'grow-bag'],
    badge: 'Fruit Plant',
    description: 'Enjoy fresh homegrown guavas with this robust guava plant. Comes in a premium grow bag, ready to plant in your balcony or garden.',
    careGuide: {
      water: 'Water every 2-3 days',
      light: 'Full sun',
      temperature: '23-38°C',
      humidity: 'Low to moderate'
    },
    inStock: true,
    variants: [
      { id: 41678901234, size: 'Small Plant', height: '25-35 cm', price: 649 }
    ]
  },

  // ─── INDOOR PLANTS ────────────────────────────────────────────────────────
  {
    id: 17,
    slug: 'monstera-deliciosa',
    name: 'Monstera Deliciosa',
    subtitle: 'Iconic split-leaf tropical beauty',
    price: 799,
    mrp: 1099,
    rating: 4.88,
    reviews: 312,
    image: 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=400&h=400&fit=crop',
    category: 'indoor',
    tags: ['indoor', 'tropical', 'large', 'statement'],
    badge: 'Trending',
    description: 'Monstera Deliciosa, the Swiss Cheese Plant, is the iconic tropical houseplant of the decade. Its dramatic split leaves make it a must-have for any plant lover.',
    careGuide: {
      water: 'Water when top 2 inches of soil dry',
      light: 'Bright indirect light',
      temperature: '18-30°C',
      humidity: 'Moderate to high'
    },
    inStock: true,
    variants: [
      { id: 41789012345, size: 'Small', height: '25-35 cm', price: 799 },
      { id: 41789012346, size: 'Medium', height: '45-60 cm', price: 1199 }
    ]
  },
  {
    id: 18,
    slug: 'pothos-marble-queen',
    name: 'Pothos Marble Queen',
    subtitle: 'Elegant variegated trailing plant',
    price: 249,
    mrp: 349,
    rating: 4.75,
    reviews: 156,
    image: 'https://images.unsplash.com/photo-1592150621744-aca64f48394a?w=400&h=400&fit=crop',
    category: 'indoor',
    tags: ['indoor', 'trailing', 'variegated', 'low-maintenance'],
    badge: null,
    description: 'Marble Queen Pothos features stunning white and green marbled leaves on trailing vines. One of the most beautiful and easy-to-grow houseplants.',
    careGuide: {
      water: 'Water when top soil dries',
      light: 'Low to bright indirect light',
      temperature: '15-30°C',
      humidity: 'Moderate'
    },
    inStock: true,
    variants: [
      { id: 41890123456, size: 'Small', height: '15-25 cm', price: 249 }
    ]
  },

  // ─── FLOWERING PLANTS ─────────────────────────────────────────────────────
  {
    id: 19,
    slug: 'hibiscus-plant-red',
    name: 'Hibiscus Plant - Red',
    subtitle: 'Vibrant tropical flowering plant',
    price: 349,
    mrp: 499,
    rating: 4.7,
    reviews: 89,
    image: 'https://images.unsplash.com/photo-1534329539061-64caeb388c42?w=400&h=400&fit=crop',
    category: 'flowering',
    tags: ['outdoor', 'flowering', 'tropical', 'colorful'],
    badge: null,
    description: 'The Hibiscus is a tropical classic known for its large, vibrant red flowers. A beautiful addition to gardens, balconies, and patios.',
    careGuide: {
      water: 'Water daily in summer, every 2-3 days in winter',
      light: 'Full sun',
      temperature: '20-35°C',
      humidity: 'Moderate'
    },
    inStock: true,
    variants: [
      { id: 41901234567, size: 'Small', height: '20-30 cm', price: 349 },
      { id: 41901234568, size: 'Medium', height: '40-60 cm', price: 549 }
    ]
  },
  {
    id: 20,
    slug: 'rose-plant-red',
    name: 'Rose Plant - Red',
    subtitle: 'Classic fragrant rose for home gardens',
    price: 299,
    mrp: 399,
    rating: 4.65,
    reviews: 201,
    image: 'https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=400&h=400&fit=crop',
    category: 'flowering',
    tags: ['outdoor', 'flowering', 'fragrant', 'gifting'],
    badge: 'Gifting',
    description: 'Nothing says love like a beautiful red rose. This robust rose plant will reward you with stunning fragrant blooms for years.',
    careGuide: {
      water: 'Water every 1-2 days',
      light: 'Full sun (6+ hours)',
      temperature: '15-30°C',
      humidity: 'Moderate'
    },
    inStock: true,
    variants: [
      { id: 41912345678, size: 'Small', height: '20-30 cm', price: 299 }
    ]
  },

  // ─── SUCCULENTS & CACTI ───────────────────────────────────────────────────
  {
    id: 21,
    slug: 'aloe-vera-plant',
    name: 'Aloe Vera Plant',
    subtitle: 'Medicinal gel plant for home',
    price: 199,
    mrp: 299,
    rating: 4.8,
    reviews: 445,
    image: 'https://images.unsplash.com/photo-1596547609652-9cf5d8d76921?w=400&h=400&fit=crop',
    category: 'succulents',
    tags: ['indoor', 'outdoor', 'medicinal', 'succulent', 'low-maintenance'],
    badge: 'Medicinal',
    description: 'Aloe Vera is one of nature\'s most versatile plants. Use the gel for skin care, hair care, and minor burns. Extremely easy to grow and nearly indestructible.',
    careGuide: {
      water: 'Water every 2-3 weeks',
      light: 'Bright indirect to direct sunlight',
      temperature: '18-35°C',
      humidity: 'Low'
    },
    inStock: true,
    variants: [
      { id: 41923456789, size: 'Small', height: '15-25 cm', price: 199 },
      { id: 41923456790, size: 'Medium', height: '30-45 cm', price: 349 }
    ]
  },
  {
    id: 22,
    slug: 'cactus-assorted',
    name: 'Cactus Assorted (Set of 3)',
    subtitle: 'Low-maintenance desert beauties',
    price: 299,
    mrp: 449,
    rating: 4.75,
    reviews: 132,
    image: 'https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?w=400&h=400&fit=crop',
    category: 'succulents',
    tags: ['indoor', 'outdoor', 'cactus', 'low-maintenance', 'set'],
    badge: 'Value Pack',
    description: 'Get three beautiful assorted cacti in one pack. Each cactus is unique and comes in its own AGRO pot. Perfect for windowsills and desks.',
    careGuide: {
      water: 'Water every 2-4 weeks',
      light: 'Bright direct sunlight',
      temperature: '18-40°C',
      humidity: 'Low'
    },
    inStock: true,
    variants: [
      { id: 41934567890, size: 'Mini Set of 3', height: '8-15 cm', price: 299 }
    ]
  },

  // ─── AIR PURIFYING ────────────────────────────────────────────────────────
  {
    id: 23,
    slug: 'spider-plant-green',
    name: 'Spider Plant Green',
    subtitle: 'NASA-approved air purifier',
    price: 179,
    mrp: 249,
    rating: 4.72,
    reviews: 208,
    image: 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=400&h=400&fit=crop',
    category: 'air-purifying',
    tags: ['indoor', 'air-purifying', 'hanging', 'pet-friendly'],
    badge: 'NASA Approved',
    description: 'NASA\'s clean air study listed the Spider Plant among the best air-purifying plants. Removes formaldehyde and xylene from the air. Safe for pets and children.',
    careGuide: {
      water: 'Water every 1-2 weeks',
      light: 'Indirect light',
      temperature: '13-27°C',
      humidity: 'Moderate'
    },
    inStock: true,
    variants: [
      { id: 41945678901, size: 'Small', height: '15-25 cm', price: 179 }
    ]
  },
  {
    id: 24,
    slug: 'dracaena-marginata',
    name: 'Dracaena Marginata',
    subtitle: 'Dramatic air-purifying tree',
    price: 699,
    mrp: 999,
    rating: 4.8,
    reviews: 78,
    image: 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=400&h=400&fit=crop',
    category: 'air-purifying',
    tags: ['indoor', 'air-purifying', 'tall', 'statement'],
    badge: null,
    description: 'The Dracaena Marginata is a dramatic, architectural plant with long, slender red-edged green leaves. One of the best plants for improving indoor air quality.',
    careGuide: {
      water: 'Water every 1-2 weeks',
      light: 'Bright indirect light',
      temperature: '18-30°C',
      humidity: 'Low to moderate'
    },
    inStock: true,
    variants: [
      { id: 41956789012, size: 'Medium', height: '50-70 cm', price: 699 },
      { id: 41956789013, size: 'Large', height: '80-100 cm', price: 1099 }
    ]
  },

  // ─── SEEDS ────────────────────────────────────────────────────────────────
  {
    id: 25,
    slug: 'tomato-seeds-pack',
    name: 'Cherry Tomato Seeds',
    subtitle: 'Grow sweet tomatoes at home',
    price: 99,
    mrp: 149,
    rating: 4.6,
    reviews: 345,
    image: 'https://images.unsplash.com/photo-1592921870789-04563d55041c?w=400&h=400&fit=crop',
    category: 'seeds',
    tags: ['vegetable', 'seeds', 'edible', 'beginner'],
    badge: 'Easy to Grow',
    description: 'Grow your own cherry tomatoes at home. This pack contains 20 premium quality seeds with a germination rate of 85%+. Includes care guide.',
    careGuide: {
      water: 'Keep soil moist, water every 1-2 days',
      light: 'Full sun',
      temperature: '20-30°C',
      humidity: 'Moderate'
    },
    inStock: true,
    variants: [
      { id: 41967890123, size: 'Pack of 20 seeds', height: 'N/A', price: 99 }
    ]
  },
  {
    id: 26,
    slug: 'marigold-seeds-pack',
    name: 'Marigold Seeds (African)',
    subtitle: 'Bright, cheerful garden flowers',
    price: 79,
    mrp: 119,
    rating: 4.55,
    reviews: 289,
    image: 'https://images.unsplash.com/photo-1490750967868-88df5691cc83?w=400&h=400&fit=crop',
    category: 'seeds',
    tags: ['flower', 'seeds', 'garden', 'colorful'],
    badge: null,
    description: 'African Marigolds are one of the most popular and easiest flowers to grow. Bright orange and yellow blooms all season long.',
    careGuide: {
      water: 'Water when soil is dry',
      light: 'Full sun',
      temperature: '18-30°C',
      humidity: 'Low to moderate'
    },
    inStock: true,
    variants: [
      { id: 41978901234, size: 'Pack of 25 seeds', height: 'N/A', price: 79 }
    ]
  },

  // ─── POTS & PLANTERS ──────────────────────────────────────────────────────
  {
    id: 27,
    slug: 'ceramic-pot-white-6inch',
    name: 'Ceramic Pot - White (6 inch)',
    subtitle: 'Elegant white ceramic planter',
    price: 349,
    mrp: 499,
    rating: 4.7,
    reviews: 156,
    image: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=400&h=400&fit=crop',
    category: 'pots',
    tags: ['ceramic', 'pot', 'planter', 'white', 'elegant'],
    badge: null,
    description: 'A minimalist white ceramic pot with a drainage hole and saucer. Perfect for indoor plants. Pairs beautifully with any decor style.',
    careGuide: null,
    inStock: true,
    variants: [
      { id: 41989012345, size: '4 inch', height: 'N/A', price: 249 },
      { id: 41989012346, size: '6 inch', height: 'N/A', price: 349 },
      { id: 41989012347, size: '8 inch', height: 'N/A', price: 549 }
    ]
  },
  {
    id: 28,
    slug: 'terracotta-pot-set',
    name: 'Terracotta Pots - Set of 3',
    subtitle: 'Classic clay pots for every plant',
    price: 299,
    mrp: 449,
    rating: 4.8,
    reviews: 234,
    image: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=400&h=400&fit=crop',
    category: 'pots',
    tags: ['terracotta', 'pot', 'set', 'clay', 'classic'],
    badge: 'Value Pack',
    description: 'A set of 3 classic terracotta pots in different sizes. Perfect for succulents, herbs, and small indoor plants. Porous clay promotes healthy root growth.',
    careGuide: null,
    inStock: true,
    variants: [
      { id: 41990123456, size: 'Set of 3 (4"+6"+8")', height: 'N/A', price: 299 }
    ]
  },

  // ─── PLANT CARE ───────────────────────────────────────────────────────────
  {
    id: 29,
    slug: 'Sunttekagro-perlite-potting-mix',
    name: 'Sunttek Agriculture products Perlite Potting Mix',
    subtitle: 'Premium well-draining potting medium',
    price: 249,
    mrp: 349,
    rating: 4.85,
    reviews: 178,
    image: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=400&h=400&fit=crop',
    category: 'plant-care',
    tags: ['soil', 'potting-mix', 'perlite', 'drainage'],
    badge: 'Bestseller',
    description: 'Sunttek Agriculture products\'s premium perlite potting mix provides excellent drainage and aeration for all indoor plants. Prevents root rot and promotes healthy growth.',
    careGuide: null,
    inStock: true,
    variants: [
      { id: 42001234567, size: '2 kg', height: 'N/A', price: 249 },
      { id: 42001234568, size: '5 kg', height: 'N/A', price: 549 }
    ]
  },
  {
    id: 30,
    slug: 'neem-oil-organic-pesticide',
    name: 'Neem Oil Organic Pesticide',
    subtitle: '100% organic pest control solution',
    price: 199,
    mrp: 299,
    rating: 4.75,
    reviews: 290,
    image: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=400&h=400&fit=crop',
    category: 'plant-care',
    tags: ['pest-control', 'organic', 'neem', 'spray'],
    badge: 'Organic',
    description: '100% natural neem oil spray. Effective against aphids, mealybugs, spider mites, and fungal diseases. Safe for plants, humans, and pets.',
    careGuide: null,
    inStock: true,
    variants: [
      { id: 42012345678, size: '100 ml', height: 'N/A', price: 199 },
      { id: 42012345679, size: '250 ml', height: 'N/A', price: 399 }
    ]
  },
  // ─── GIFTING BUNDLES ───────────────────────────────────────────────────────
  {
    id: 101,
    slug: 'good-luck-jade-bundle',
    name: 'Good Luck Jade Bundle',
    subtitle: 'Perfect for new beginnings',
    price: 899,
    mrp: 1099,
    rating: 4.9,
    reviews: 142,
    image: 'https://images.unsplash.com/photo-1599598425947-3300262b7194?q=80&w=600&auto=format&fit=crop',
    category: 'gifting',
    tags: ['gifting', 'bundle', 'indoor', 'jade', 'lucky'],
    badge: 'Bestseller',
    description: 'The perfect bundle for new beginnings, housewarmings, or corporate gifting. Features a beautiful mini Jade plant with premium organic soil and a designer ceramic pot.',
    careGuide: {
      water: 'Water once a week, allow soil to dry completely',
      light: 'Bright indirect to direct sunlight',
      temperature: '15-30°C',
      humidity: 'Low to moderate'
    },
    inStock: true,
    variants: [
      { id: 99001, size: 'Standard Bundle', height: '15-25 cm', price: 899 }
    ]
  },
  {
    id: 102,
    slug: 'air-purifying-duo',
    name: 'Air Purifying Duo',
    subtitle: 'Clean air for loved ones',
    price: 1299,
    mrp: 1599,
    rating: 4.8,
    reviews: 89,
    image: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?q=80&w=600&auto=format&fit=crop',
    category: 'gifting',
    tags: ['gifting', 'bundle', 'indoor', 'air-purifying'],
    badge: 'Most Loved',
    description: 'Show you care with this duo of powerful air-purifying plants. Perfect for bedrooms and offices to keep the air fresh and clean.',
    careGuide: {
      water: 'Water when top inch of soil is dry',
      light: 'Low to bright indirect light',
      temperature: '18-28°C',
      humidity: 'Moderate'
    },
    inStock: true,
    variants: [
      { id: 99002, size: 'Duo Bundle', height: '20-40 cm', price: 1299 }
    ]
  },
  {
    id: 103,
    slug: 'pet-friendly-trio',
    name: 'Pet-Friendly Trio',
    subtitle: 'Safe for furry friends',
    price: 1599,
    mrp: 1999,
    rating: 4.7,
    reviews: 65,
    image: 'https://images.unsplash.com/photo-1545241047-6083a36a1c08?q=80&w=600&auto=format&fit=crop',
    category: 'gifting',
    tags: ['gifting', 'bundle', 'indoor', 'pet-friendly'],
    badge: null,
    description: 'A collection of three beautiful, 100% pet-safe plants. The ideal gift for the plant lover who also has cats or dogs roaming around.',
    careGuide: {
      water: 'Water when top 2 inches of soil are dry',
      light: 'Medium to bright indirect light',
      temperature: '18-26°C',
      humidity: 'Moderate to high'
    },
    inStock: true,
    variants: [
      { id: 99003, size: 'Trio Bundle', height: '15-30 cm', price: 1599 }
    ]
  },
  {
    id: 104,
    slug: 'beginner-green-set',
    name: 'Beginner Green Set',
    subtitle: 'Easy to care for plants',
    price: 999,
    mrp: 1199,
    rating: 4.9,
    reviews: 210,
    image: 'https://images.unsplash.com/photo-1596547609652-9cb5b461fa08?q=80&w=600&auto=format&fit=crop',
    category: 'gifting',
    tags: ['gifting', 'bundle', 'indoor', 'beginner-friendly'],
    badge: 'New',
    description: 'Know someone with a black thumb? This virtually unkillable plant set is the perfect introduction to plant parenthood.',
    careGuide: {
      water: 'Water sparingly, only when soil is completely dry',
      light: 'Adaptable to most light conditions',
      temperature: '15-35°C',
      humidity: 'Low to moderate'
    },
    inStock: true,
    variants: [
      { id: 99004, size: 'Beginner Bundle', height: '20-35 cm', price: 999 }
    ]
  },
  // ─── FERTILIZERS & BIO-ORGANICS ──────────────────────────────────────────
  {
    id: 'greeno-meall-garden',
    slug: 'greeno-meall-garden',
    name: 'Greeno Meall Garden',
    subtitle: 'Organic Fish Meal Fertilizer for Garden & Plants',
    price: 126,
    mrp: 199,
    rating: 4.92,
    reviews: 580,
    image: '/images/greeno-meall.jpg',
    category: 'fertilizers',
    tags: ['fertilizers', 'organic', 'fish-meal', 'garden', 'greeno'],
    badge: 'Bestseller',
    description: 'Greeno Meall Garden is the leading fish meal fertilizer in the Indian market. Made from fish protein, bone meal, neem flour, and 32 types of beneficial bacteria.',
    courierType: 'extra',
    courierCharge: 45,
    inStock: true,
    variants: [
      { id: 'v-gm-500g', size: '500g Pack', price: 126, mrp: 199 }
    ]
  },
  {
    id: 'greeno-meall-garden-249',
    slug: 'greeno-meall-garden-249',
    name: 'Greeno Meall Garden @249',
    subtitle: 'Free Home Delivery All Over India',
    price: 249,
    mrp: 349,
    rating: 4.95,
    reviews: 640,
    image: '/images/greeno-meall.jpg',
    category: 'fertilizers',
    tags: ['fertilizers', 'organic', 'fish-meal', 'garden', 'greeno'],
    badge: 'Free Delivery',
    description: 'Greeno Meall Garden with Free Home Delivery all over India. Complete organic solution for healthy root development and pest immunity.',
    courierType: 'included',
    courierCharge: 0,
    inStock: true,
    variants: [
      { id: 'v-gm-249-1kg', size: '1 Kg Pack', price: 249, mrp: 349 }
    ]
  },
  {
    id: 'max-root-500g',
    slug: 'max-root-500g',
    name: 'Max Root 500 GM',
    subtitle: 'Free Home Delivery All Over India',
    price: 510,
    mrp: 699,
    rating: 4.9,
    reviews: 320,
    image: '/images/Max-root.png',
    category: 'fertilizers',
    tags: ['fertilizers', 'root-booster', 'organic', 'max-root'],
    badge: 'Top Rated',
    description: 'Max Root is an advanced root growth promoter that maximizes white root branching and nutrient absorption.',
    courierType: 'included',
    courierCharge: 0,
    inStock: true,
    variants: [
      { id: 'v-mr-500g', size: '500 GM', price: 510, mrp: 699 }
    ]
  },
  {
    id: 'boroshine',
    slug: 'boroshine',
    name: 'Boroshine',
    subtitle: 'High purity micronutrient fertilizer',
    price: 399,
    mrp: 499,
    rating: 4.85,
    reviews: 190,
    image: '/images/fertilizer.png',
    category: 'fertilizers',
    tags: ['fertilizers', 'micronutrient', 'boroshine'],
    badge: 'Premium',
    description: 'Boroshine ensures uniform flowering, prevents fruit cracking and promotes vigorous crop growth.',
    courierType: 'included',
    courierCharge: 0,
    inStock: true,
    variants: [
      { id: 'v-boro-1', size: 'Standard', price: 399, mrp: 499 }
    ]
  }
];

// Helper to get live products list (including items created in Admin Dashboard)
export const getAllProducts = () => {
  let list = initialProducts;
  try {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('Sunttekagro_admin_products');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const dbIds = new Set(parsed.map(p => p.id));
          const localOnly = initialProducts.filter(p => !dbIds.has(p.id));
          list = [...parsed, ...localOnly];
        }
      }
    }
  } catch (err) {
    console.error('Failed to load admin products from localStorage', err);
  }
  return [...list].sort((a, b) => {
    const prioA = (a.priority && a.priority > 0) ? a.priority : 999999;
    const prioB = (b.priority && b.priority > 0) ? b.priority : 999999;
    if (prioA !== prioB) return prioA - prioB;
    return 0;
  });
};

// Background sync with PostgreSQL Express API Server
if (typeof window !== 'undefined') {
  fetch(`${import.meta.env.VITE_API_URL || '/api'}/products`)
    .then(res => res.ok ? res.json() : null)
    .then(data => {
      if (Array.isArray(data) && data.length > 0) {
        // Strip heavy base64 strings (like QR code or base64 gallery) to prevent exhausting browser quota
        const sanitized = data.map(p => {
          const copy = { ...p };
          if (typeof copy.qrCode === 'string' && copy.qrCode.startsWith('data:')) {
            delete copy.qrCode;
          }
          if (Array.isArray(copy.gallery)) {
            copy.gallery = copy.gallery.filter(img => typeof img === 'string' && !img.startsWith('data:'));
          }
          return copy;
        });
        try {
          localStorage.setItem('Sunttekagro_admin_products', JSON.stringify(sanitized));
        } catch (e) {
          console.warn('[products.js] Failed to cache admin products in localStorage (quota reached):', e);
        }
      }
    })
    .catch(() => {});
}

// Dynamic proxy array that forwards all accesses to live getAllProducts()
export const products = new Proxy([], {
  get(target, prop) {
    const list = getAllProducts();
    const val = Reflect.get(list, prop, list);
    return typeof val === 'function' ? val.bind(list) : val;
  }
});

// Helper functions
export const getProductsByCategory = (category) => {
  const list = getAllProducts();
  if (category === 'all' || category === 'plants') return list;
  return list.filter(p => p.category === category || (p.tags && p.tags.includes(category)));
};

export const getFeaturedProducts = (category, limit = 8) => {
  const list = getAllProducts();
  return list.filter(p => p.category === category).slice(0, limit);
};

export const getProductBySlug = (slug) => {
  const list = getAllProducts();
  return list.find(p => p.slug === slug);
};

export const getRelatedProducts = (product, limit = 4) => {
  const list = getAllProducts();
  return list
    .filter(p => p.id !== product?.id && (p.tags && product?.tags && p.tags.some(t => product.tags.includes(t))))
    .slice(0, limit);
};
