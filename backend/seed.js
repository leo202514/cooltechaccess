const mongoose = require('mongoose');
const { OU, Division } = require('./models/Models');
require('dotenv').config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    // 1. Clear existing data
    await OU.deleteMany({});
    await Division.deleteMany({});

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
              siteName: 'Internal Wiki',
              username: 'admin',
              password: 'password123',
            },
          ],
        });
      });
    });

    await Division.insertMany(divisionsToCreate);
    console.log(
      `✅ ${divisionsToCreate.length} Divisions seeded and linked to OUs.`
    );

    process.exit();
  } catch (err) {
    console.error('❌ Seeding failed:', err);
    process.exit(1);
  }
};

seedData();
