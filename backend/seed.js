const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { OU, Division, User } = require('./models/Models');
require('dotenv').config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB...');

    // 1. Clear existing data
    await OU.deleteMany({});
    await Division.deleteMany({});
    await User.deleteMany({});
    console.log('🗑️ Existing data cleared.');

    // 2. Create OUs
    const ouNames = [
      'News management',
      'Software reviews',
      'Hardware reviews',
      'Opinion publishing',
    ];
    const createdOUs = await OU.insertMany(ouNames.map((name) => ({ name })));
    console.log('✅ OUs seeded.');

    // 3. Create Divisions for each OU
    const divisionsToCreate = [];
    const standardDivs = ['IT', 'Finances', 'Writing', 'Development'];

    createdOUs.forEach((ou) => {
      standardDivs.forEach((divName) => {
        divisionsToCreate.push({
          name: divName,
          ouId: ou._id,
          credentialRepository: [
            {
              siteName: `${ou.name} - ${divName} Internal Wiki`,
              username: 'admin_user',
              password: 'password123',
            },
          ],
        });
      });
    });

    const createdDivs = await Division.insertMany(divisionsToCreate);
    console.log(`✅ ${createdDivs.length} Divisions seeded.`);

    // 4. Find specific IDs for the Normal User allocation
    const newsManagementOU = createdOUs.find(
      (ou) => ou.name === 'News management'
    );
    const softwareReviewsOU = createdOUs.find(
      (ou) => ou.name === 'Software reviews'
    );

    const newsIT = createdDivs.find(
      (d) => d.name === 'IT' && d.ouId.equals(newsManagementOU._id)
    );
    const softwareFinances = createdDivs.find(
      (d) => d.name === 'Finances' && d.ouId.equals(softwareReviewsOU._id)
    );

    // 5. Create Default Users
    const adminPassword = await bcrypt.hash('Admin123!', 10);
    const userPassword = await bcrypt.hash('User123!', 10);

    await User.create([
      {
        username: 'admin_test',
        password: adminPassword,
        role: 'Admin',
        assignedDivisions: [], // Admins bypass division checks
      },
      {
        username: 'user_test',
        password: userPassword,
        role: 'Normal',
        assignedDivisions: [newsIT._id, softwareFinances._id],
      },
    ]);

    console.log('👤 Test users created: admin_test and user_test');
    console.log('🚀 Seeding complete!');
    process.exit();
  } catch (err) {
    console.error('❌ Seeding failed:', err);
    process.exit(1);
  }
};

seedData();
