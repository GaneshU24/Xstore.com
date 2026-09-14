const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

const Category = require('./src/models/Category');
const SubCategory = require('./src/models/SubCategory');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/xstore';

const seedData = async () => {
  try {
    console.log('⚡ Connecting to MongoDB production instance...');
    await mongoose.connect(MONGO_URI);
    console.log('🚀 Database Connected Successfully.');

    await Category.deleteMany({});
    await SubCategory.deleteMany({});
    console.log('🧼 Existing categories and subcategories wiped completely clean.');

    const groceryParent = await Category.create({
      name: 'Groceries & Essentials',
      slug: 'groceries-essentials',
      image: 'https://dummyimage.com/800x400/0f172a/ff9900&text=Groceries',
      isActive: true,
    });

    const nonVegParent = await Category.create({
      name: 'Non-Veg & Fresh Meats',
      slug: 'non-veg-fresh-meats',
      image: 'https://dummyimage.com/800x400/0f172a/ff9900&text=Non-Veg',
      isActive: true,
    });

    const personalCareParent = await Category.create({
      name: 'Household & Personal Care',
      slug: 'household-personal-care',
      image: 'https://dummyimage.com/800x400/0f172a/ff9900&text=Care',
      isActive: true,
    });

    console.log('🏢 Parent Category Documents Ingested into Pipeline.');

    const subCategoriesPayload = [
      { name: 'Fruits & Vegetables', slug: 'fruits-vegetables', parentCategory: groceryParent._id },
      { name: 'Atta, Rice & Dals', slug: 'atta-rice-dals', parentCategory: groceryParent._id },
      { name: 'Oil & Ghee', slug: 'oil-ghee', parentCategory: groceryParent._id },
      { name: 'Masalas & Spices', slug: 'masalas-spices', parentCategory: groceryParent._id },
      { name: 'Dairy & Bread', slug: 'dairy-bread', parentCategory: groceryParent._id },

      { name: 'Fresh Chicken', slug: 'fresh-chicken', parentCategory: nonVegParent._id },
      { name: 'Mutton & Meats', slug: 'mutton-meats', parentCategory: nonVegParent._id },
      { name: 'Fish & Seafood', slug: 'fish-seafood', parentCategory: nonVegParent._id },
      { name: 'Eggs', slug: 'eggs', parentCategory: nonVegParent._id },

      { name: 'Detergents & Cleaners', slug: 'detergents-cleaners', parentCategory: personalCareParent._id },
      { name: 'Bath & Body', slug: 'bath-body', parentCategory: personalCareParent._id },
      { name: 'Hair & Skin Care', slug: 'hair-skin-care', parentCategory: personalCareParent._id },
      { name: 'Home Essentials', slug: 'home-essentials', parentCategory: personalCareParent._id },
    ];

    await SubCategory.insertMany(subCategoriesPayload);
    console.log('🎯 All Production Child Sub-Categories Successfully Mapped and Linked!');

    console.log('🏁 Database Category Initialization Sequence Complete.');

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding Pipeline Failed Error details:', error);
    try {
      await mongoose.disconnect();
    } catch (_) {
      // ignore
    }
    process.exit(1);
  }
};

seedData();

