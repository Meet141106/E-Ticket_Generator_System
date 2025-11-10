import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Event from '../models/Event.js';

dotenv.config();

const events = [
  {
    name: 'Tech Conference 2025',
    date: new Date('2025-12-15'),
    location: 'Convention Center, Mumbai',
    description: 'Annual technology conference featuring latest innovations in AI, Web3, and Cloud Computing'
  },
  {
    name: 'Music Festival 2025',
    date: new Date('2025-11-20'),
    location: 'Open Air Stadium, Bangalore',
    description: 'Three-day music festival with international and local artists'
  },
  {
    name: 'Startup Summit',
    date: new Date('2025-11-30'),
    location: 'Business Hub, Delhi',
    description: 'Connect with investors, mentors, and fellow entrepreneurs'
  },
  {
    name: 'Art Exhibition',
    date: new Date('2025-12-05'),
    location: 'Art Gallery, Pune',
    description: 'Contemporary art exhibition featuring emerging artists'
  }
];

const seedEvents = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB Connected');

    // Clear existing events
    await Event.deleteMany();
    console.log('🗑️  Cleared existing events');

    // Insert new events
    await Event.insertMany(events);
    console.log('✅ Sample events created successfully');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

seedEvents();
