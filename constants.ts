export const GENDER_OPTIONS: string[] = ['Nữ', 'Nam'];
export const EXPRESSION_OPTIONS: string[] = ['Như gốc', 'Mỉm cười', 'Nghiêm túc'];

// Define a constant for the reference image attire option to prevent typos
export const REFERENCE_ATTIRE_OPTION = 'Ảnh tham chiếu';

export const ATTIRE_OPTIONS: string[] = [
  'Áo như ảnh gốc',
  REFERENCE_ATTIRE_OPTION,
  'Áo sơ mi',
  'Áo sơ mi trắng',
  'Áo sơ mi có cavat',
  'Áo polo',
  'Áo kiểu',
  'Áo thun',
  'Áo vest/Suit',
  'Đồ công sở',
  'Khăn quàng đỏ',
  'Áo dài',
  'Áo dài có màu và hoa văn',
];

export const ACCESSORY_OPTIONS: string[] = [
  'Như ảnh gốc',
  'Thêm kẹp tóc/Băng đô',
  'Thêm mắt kính',
  'Xóa mắt kính',
  'Thêm dây chuyền',
  'Thêm bông tai',
];

export const HAIRSTYLE_OPTIONS: string[] = ['Gọn gàng', 'Tóc ngắn', 'Tóc dài', 'Buộc sau', 'Thời trang'];
export const BACKGROUND_OPTIONS: string[] = ['Xanh dương', 'Trắng', 'Xám'];
export const PRINT_SIZE_OPTIONS: string[] = ['2x3', '3x4', '4x6', '3.5x4.5', '5x5'];

// Mappings for generating the English prompt for the AI
export const VIETNAMESE_TO_ENGLISH_MAP: { [key: string]: string } = {
  // Attire - new option
  'Áo như ảnh gốc': 'keep the original attire',
  [REFERENCE_ATTIRE_OPTION]: 'use the attire from the provided reference image',
  // Gender
  'Nữ': 'female',
  'Nam': 'male',
  // Expression
  'Như gốc': 'original expression',
  'Mỉm cười': 'a light smile',
  'Nghiêm túc': 'a serious, neutral expression',
  // Attire
  'Áo sơ mi': 'a formal button-up shirt',
  'Áo sơ mi trắng': 'a white formal button-up shirt',
  'Áo sơ mi có cavat': 'a formal button-up shirt with a tie',
  'Áo polo': 'a polo shirt',
  'Áo kiểu': 'a stylish blouse',
  'Áo thun': 'a simple t-shirt',
  'Áo vest/Suit': 'a formal suit or vest',
  'Đồ công sở': 'professional office attire',
  'Khăn quàng đỏ': 'a red scarf',
  'Áo dài': 'a traditional Vietnamese Ao Dai',
  'Áo dài có màu và hoa văn': 'a traditional Vietnamese Ao Dai with colors and patterns',
  // Accessories
  'Như ảnh gốc': 'keep the original accessories',
  'Thêm kẹp tóc/Băng đô': 'add a simple and subtle hair clip or headband',
  'Thêm mắt kính': 'add a pair of simple, professional-looking eyeglasses',
  'Xóa mắt kính': 'remove any eyeglasses from the subject',
  'Thêm dây chuyền': 'add a simple and subtle necklace',
  'Thêm bông tai': 'add a pair of small, simple stud earrings',
  // Hairstyle
  'Gọn gàng': 'a neat and tidy hairstyle',
  'Tóc ngắn': 'short hair',
  'Tóc dài': 'long hair',
  'Buộc sau': 'hair tied back',
  'Thời trang': 'a modern, fashionable hairstyle',
  // Background
  'Xanh dương': 'solid light blue',
  'Trắng': 'solid white',
  'Xám': 'solid light gray',
};