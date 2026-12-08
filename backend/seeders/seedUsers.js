require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');


const dummyUsers = [
    {
        name: 'Arun Kumar',
        email: 'arun@example.com',
        password: 'password123',
        dob: '1996-05-08',
        phone: '9876543210',
        address: 'Madurai, Tamil Nadu',
        profile_image: '',
    },
    {
        name: 'Sharumathi',
        email: 'sharumathi@example.com',
        password: 'password123',
        dob: '1998-08-15',
        phone: '9123456780',
        address: 'Coimbatore, Tamil Nadu',
        profile_image: '',
    }
];

const seedUsers = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB for seeding...');

        for (const userData of dummyUsers) {
            const exists = await User.findOne({ email: userData.email });

            if (exists) {
                console.log(`Skipped (already exists): ${userData.email}`);
                continue;
            }

            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(userData.password, salt);

            await User.create({
                ...userData,
                password: hashedPassword,
            });
            console.log(`Seeded user: ${userData.email}`);
        }

        console.log('Seeding completed!');
        process.exit(0);
    } catch (error) {
        console.error('Seeding error:', error.message);
        process.exit(1);
    }
};

seedUsers();