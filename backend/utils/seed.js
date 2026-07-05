// Populates the database with a few sample temples, an admin account and
// upcoming slots so the app is ready to explore immediately after setup.
//
// Run with: npm run seed

require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Temple = require('../models/Temple');
const Slot = require('../models/Slot');
const Booking = require('../models/Booking');

const temples = [
  {
    name: 'Sri Venkateswara Temple',
    deity: 'Lord Venkateswara',
    city: 'Tirupati',
    state: 'Andhra Pradesh',
    address: 'Tirumala Hills, Tirupati, Andhra Pradesh 517504',
    description:
      'One of the most visited pilgrimage sites in the world, dedicated to Lord Venkateswara, an incarnation of Lord Vishnu.',
    imageUrl: 'https://images.unsplash.com/photo-1621996659490-3bd1fdaeb7ca?w=800',
    timings: '3:00 AM - 1:00 AM (next day)',
    poojaTypes: [
      { name: 'General Darshan', description: 'Standard queue darshan', price: 0 },
      { name: 'Special Entry Darshan', description: 'Faster access darshan ticket', price: 300 },
      { name: 'Kalyanotsavam Seva', description: 'Celestial wedding ceremony seva', price: 1000 },
    ],
  },
  {
    name: 'Meenakshi Amman Temple',
    deity: 'Goddess Meenakshi & Lord Sundareswarar',
    city: 'Madurai',
    state: 'Tamil Nadu',
    address: 'Madurai Main, Madurai, Tamil Nadu 625001',
    description:
      'A historic Dravidian-style temple famed for its towering, intricately sculpted gopurams.',
    imageUrl: 'https://images.unsplash.com/photo-1600100397608-f0d5c1b95b52?w=800',
    timings: '5:00 AM - 12:30 PM, 4:00 PM - 9:30 PM',
    poojaTypes: [
      { name: 'General Darshan', description: 'Standard queue darshan', price: 0 },
      { name: 'Special Darshan', description: 'Shorter queue darshan ticket', price: 100 },
      { name: 'Abhishekam Seva', description: 'Sacred ritual bathing ceremony', price: 500 },
    ],
  },
  {
    name: 'Kashi Vishwanath Temple',
    deity: 'Lord Shiva',
    city: 'Varanasi',
    state: 'Uttar Pradesh',
    address: 'Lahori Tola, Varanasi, Uttar Pradesh 221001',
    description:
      'One of the twelve Jyotirlingas, situated on the banks of the holy river Ganga.',
    imageUrl: 'https://images.unsplash.com/photo-1561361058-c24cecda6bdc?w=800',
    timings: '3:00 AM - 11:00 PM',
    poojaTypes: [
      { name: 'General Darshan', description: 'Standard queue darshan', price: 0 },
      { name: 'Sugam Darshan', description: 'Convenient faster darshan ticket', price: 300 },
      { name: 'Rudrabhishek', description: 'Special Shiva abhishekam ritual', price: 750 },
    ],
  },
  {
    name: 'Siddhivinayak Temple',
    deity: 'Lord Ganesha',
    city: 'Mumbai',
    state: 'Maharashtra',
    address: 'Prabhadevi, Mumbai, Maharashtra 400028',
    description: 'A beloved Ganesha shrine visited by devotees from all walks of life.',
    imageUrl: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=800',
    timings: '5:30 AM - 10:00 PM',
    poojaTypes: [
      { name: 'General Darshan', description: 'Standard queue darshan', price: 0 },
      { name: 'VIP Darshan', description: 'Priority entry darshan ticket', price: 200 },
    ],
  },
];

const seed = async () => {
  await connectDB();

  console.log('Clearing existing data...');
  await Promise.all([
    User.deleteMany({}),
    Temple.deleteMany({}),
    Slot.deleteMany({}),
    Booking.deleteMany({}),
  ]);

  console.log('Creating admin account...');
  await User.create({
    name: 'Darshan Admin',
    email: 'admin@darshanease.com',
    phone: '9999999999',
    password: 'admin123',
    role: 'admin',
  });

  console.log('Creating sample devotee account...');
  await User.create({
    name: 'Ravi Kumar',
    email: 'devotee@example.com',
    phone: '9876543210',
    password: 'devotee123',
    role: 'devotee',
  });

  console.log('Creating temples...');
  const createdTemples = await Temple.insertMany(temples);

  console.log('Creating slots for the next 5 days...');
  const slotTimes = [
    ['06:00', '07:00'],
    ['07:00', '08:00'],
    ['09:00', '10:00'],
    ['11:00', '12:00'],
    ['16:00', '17:00'],
    ['18:00', '19:00'],
  ];

  const slotDocs = [];
  for (const temple of createdTemples) {
    for (let dayOffset = 0; dayOffset < 5; dayOffset++) {
      const date = new Date();
      date.setDate(date.getDate() + dayOffset);
      date.setHours(0, 0, 0, 0);

      for (const [startTime, endTime] of slotTimes) {
        slotDocs.push({
          temple: temple._id,
          date,
          startTime,
          endTime,
          capacity: 50,
          bookedCount: 0,
        });
      }
    }
  }
  await Slot.insertMany(slotDocs);

  console.log('Seed complete!');
  console.log('----------------------------------------');
  console.log('Admin login   : admin@darshanease.com / admin123');
  console.log('Devotee login : devotee@example.com / devotee123');
  console.log('----------------------------------------');

  await mongoose.disconnect();
  process.exit(0);
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
