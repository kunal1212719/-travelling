import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import { User } from '../models/User.js';
import { Trip } from '../models/Trip.js';
import { Activity } from '../models/Activity.js';
import { PackingItem } from '../models/PackingItem.js';
import { Invite } from '../models/Invite.js';
import { connectDB, disconnectDB } from '../config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../.env') });

const seedDatabase = async () => {
  try {
    await connectDB();
    console.log('[SEED] Clearing existing data...');
    await User.deleteMany({});
    await Trip.deleteMany({});
    await Activity.deleteMany({});
    await PackingItem.deleteMany({});
    await Invite.deleteMany({});

    console.log('[SEED] Creating sample users...');
    const salt = await bcrypt.genSalt(10);
    const demoPasswordHash = await bcrypt.hash('password123', salt);

    const alice = await User.create({
      name: 'Alice Cooper',
      email: 'alice@example.com',
      passwordHash: demoPasswordHash,
      avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=256&q=80',
    });

    const bob = await User.create({
      name: 'Bob Martinez',
      email: 'bob@example.com',
      passwordHash: demoPasswordHash,
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=256&q=80',
    });

    const charlie = await User.create({
      name: 'Charlie Zhang',
      email: 'charlie@example.com',
      passwordHash: demoPasswordHash,
      avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=256&q=80',
    });

    console.log('[SEED] Creating sample trip 1: Tokyo & Kyoto Adventure...');
    const startDate = new Date();
    startDate.setDate(startDate.getDate() + 14); // 2 weeks ahead
    const endDate = new Date(startDate);
    endDate.setDate(startDate.getDate() + 4); // 5 days duration

    const trip1 = await Trip.create({
      ownerId: alice._id,
      title: 'Tokyo & Kyoto Cultural Odyssey',
      destination: 'Tokyo, Japan',
      startDate,
      endDate,
      currency: 'USD',
      budget: 3500,
      coverUrl: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1200&q=80',
      collaborators: [
        { user: alice._id, role: 'owner' },
        { user: bob._id, role: 'editor' },
        { user: charlie._id, role: 'viewer' },
      ],
      isPublic: true,
      shareToken: 'tokyo-explore-demo-token',
    });

    console.log('[SEED] Creating activities for Trip 1...');
    const activities = [
      // Day 1
      {
        tripId: trip1._id,
        dayNumber: 1,
        order: 0,
        title: 'Arrive at Haneda International Airport',
        category: 'Flight',
        time: '14:30',
        location: 'Haneda Airport (HND), Ota City, Tokyo',
        coordinates: { lat: 35.5494, lng: 139.7798 },
        cost: 650,
        notes: 'Collect pocket Wi-Fi and Pasmo transit IC card at terminal 3 arrival lobby.',
      },
      {
        tripId: trip1._id,
        dayNumber: 1,
        order: 1,
        title: 'Check into Shibuya Stream Hotel',
        category: 'Lodging',
        time: '16:30',
        location: 'Shibuya Stream Hotel, 3-21-3 Shibuya',
        coordinates: { lat: 35.6575, lng: 139.7028 },
        cost: 280,
        notes: 'Reservation code: WANDERTXT-29. Early check-in requested.',
      },
      {
        tripId: trip1._id,
        dayNumber: 1,
        order: 2,
        title: 'Shibuya Crossing & Izakaya Dinner',
        category: 'Food & Dining',
        time: '19:00',
        location: 'Shibuya Crossing & Nonbei Yokocho',
        coordinates: { lat: 35.6595, lng: 139.7005 },
        cost: 65,
        notes: 'Enjoy yakitori skewers and draft Sapporo under the neon lanterns.',
      },

      // Day 2
      {
        tripId: trip1._id,
        dayNumber: 2,
        order: 0,
        title: 'Morning Walk at Meiji Shrine & Yoyogi Park',
        category: 'Sightseeing',
        time: '08:30',
        location: '1-1 Yoyogikamizonacho, Shibuya',
        coordinates: { lat: 35.6764, lng: 139.6993 },
        cost: 0,
        notes: 'Walk through cedar forest paths and write ema wooden prayer plaques.',
      },
      {
        tripId: trip1._id,
        dayNumber: 2,
        order: 1,
        title: 'Harajuku Takeshita Street Food Crawl',
        category: 'Food & Dining',
        time: '11:30',
        location: 'Takeshita St, Jingumae, Shibuya',
        coordinates: { lat: 35.6716, lng: 139.7032 },
        cost: 35,
        notes: 'Try Marion Crepes and sweet potato cheese toast.',
      },
      {
        tripId: trip1._id,
        dayNumber: 2,
        order: 2,
        title: 'teamLab Planets Digital Art Immersion',
        category: 'Activity',
        time: '14:30',
        location: '6-1-16 Toyosu, Koto City',
        coordinates: { lat: 35.6491, lng: 139.7898 },
        cost: 72,
        notes: 'Tickets booked for 14:30 entry. Wear trousers that can be rolled above knees.',
      },
      {
        tripId: trip1._id,
        dayNumber: 2,
        order: 3,
        title: 'Ramen Dinner at Rokurinsha Tokyo Station',
        category: 'Food & Dining',
        time: '18:45',
        location: 'Tokyo Ramen Street, B1F Tokyo Station',
        coordinates: { lat: 35.6812, lng: 139.7671 },
        cost: 28,
        notes: 'Famous rich pork & seafood tsukemen dipping ramen.',
      },

      // Day 3
      {
        tripId: trip1._id,
        dayNumber: 3,
        order: 0,
        title: 'Historic Asakusa & Senso-ji Temple',
        category: 'Sightseeing',
        time: '09:00',
        location: '2-3-1 Asakusa, Taito City',
        coordinates: { lat: 35.7148, lng: 139.7967 },
        cost: 15,
        notes: 'Browse Nakamise shopping street for traditional souvenirs and melonpan.',
      },
      {
        tripId: trip1._id,
        dayNumber: 3,
        order: 1,
        title: 'Tokyo Skytree Panoramic Observation Deck',
        category: 'Sightseeing',
        time: '13:00',
        location: '1-1-2 Oshiage, Sumida City',
        coordinates: { lat: 35.7101, lng: 139.8107 },
        cost: 50,
        notes: '360 degree panoramic view of Tokyo skyline with Mount Fuji visible on clear days.',
      },
      {
        tripId: trip1._id,
        dayNumber: 3,
        order: 2,
        title: 'Akihabara Electronics & Retro Arcades',
        category: 'Shopping',
        time: '16:00',
        location: 'Sotokanda, Chiyoda City',
        coordinates: { lat: 35.6983, lng: 139.7731 },
        cost: 90,
        notes: 'Gashapon capsules, retro gaming stores, and Super Potato.',
      },

      // Day 4
      {
        tripId: trip1._id,
        dayNumber: 4,
        order: 0,
        title: 'Shinkansen Bullet Train to Kyoto',
        category: 'Transport',
        time: '08:00',
        location: 'Tokyo Station -> Kyoto Station',
        coordinates: { lat: 35.6812, lng: 139.7671 },
        cost: 260,
        notes: 'Nozomi train reservation on right hand side for views of Mt Fuji.',
      },
      {
        tripId: trip1._id,
        dayNumber: 4,
        order: 1,
        title: 'Fushimi Inari-taisha 10,000 Torii Gates Hike',
        category: 'Sightseeing',
        time: '13:30',
        location: '68 Fukakusa Yabunouchicho, Fushimi Ward, Kyoto',
        coordinates: { lat: 34.9671, lng: 135.7727 },
        cost: 0,
        notes: 'Hike to the mountain summit for sunset overlooking Kyoto.',
      },

      // Day 5
      {
        tripId: trip1._id,
        dayNumber: 5,
        order: 0,
        title: 'Arashiyama Bamboo Grove & Monkey Park',
        category: 'Sightseeing',
        time: '09:00',
        location: 'Sagatenryuji Murasakinocho, Ukyo Ward, Kyoto',
        coordinates: { lat: 35.0169, lng: 135.6713 },
        cost: 25,
        notes: 'Arrive early before morning tour crowds.',
      },
      {
        tripId: trip1._id,
        dayNumber: 5,
        order: 1,
        title: 'Farewell Kaiseki Dinner in Gion District',
        category: 'Food & Dining',
        time: '19:30',
        location: 'Gion-machi, Higashiyama Ward, Kyoto',
        coordinates: { lat: 35.0037, lng: 135.7772 },
        cost: 160,
        notes: 'Traditional 9-course seasonal multi-dish banquet.',
      },
    ];

    await Activity.insertMany(activities);

    console.log('[SEED] Creating packing checklist for Trip 1...');
    const packingList = [
      { tripId: trip1._id, label: 'Passport & International Driving Permit', isPacked: true, category: 'Documents' },
      { tripId: trip1._id, label: 'Universal Travel Power Adapter (Type A)', isPacked: true, category: 'Electronics' },
      { tripId: trip1._id, label: 'Portable 20,000mAh Battery Powerbank', isPacked: true, category: 'Electronics' },
      { tripId: trip1._id, label: 'Comfortable Walking Sneakers (15k steps/day)', isPacked: true, category: 'Clothing' },
      { tripId: trip1._id, label: 'Japanese Yen Cash (many izakayas are cash-only)', isPacked: false, category: 'Essentials' },
      { tripId: trip1._id, label: 'Light Rain Jacket & Compact Umbrella', isPacked: false, category: 'Clothing' },
      { tripId: trip1._id, label: 'Coin Purse for 100/500 yen coins', isPacked: true, category: 'Accessories' },
      { tripId: trip1._id, label: 'Prescription Medication & Travel First-Aid', isPacked: false, category: 'Health' },
      { tripId: trip1._id, label: 'Luggage Tag & TSA Approved Locks', isPacked: true, category: 'Gear' },
    ];

    await PackingItem.insertMany(packingList);

    console.log('[SEED] Creating sample Trip 2 for Bob: Amalfi Coast Coastal Drive...');
    const trip2Start = new Date();
    trip2Start.setDate(trip2Start.getDate() + 45);
    const trip2End = new Date(trip2Start);
    trip2End.setDate(trip2Start.getDate() + 6);

    const trip2 = await Trip.create({
      ownerId: bob._id,
      title: 'Amalfi Coast & Capri Italian Summer',
      destination: 'Positano, Italy',
      startDate: trip2Start,
      endDate: trip2End,
      currency: 'EUR',
      budget: 4200,
      coverUrl: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1200&q=80',
      collaborators: [
        { user: bob._id, role: 'owner' },
        { user: alice._id, role: 'editor' },
      ],
      isPublic: false,
    });

    await Activity.create({
      tripId: trip2._id,
      dayNumber: 1,
      order: 0,
      title: 'Pick up Vintage Alfa Romeo at Naples Airport',
      category: 'Transport',
      time: '11:00',
      location: 'Naples International Airport (NAP)',
      coordinates: { lat: 40.8860, lng: 14.2908 },
      cost: 450,
      notes: 'Scenic drive down Strada Statale 163 Amalfitana.',
    });

    await PackingItem.create({
      tripId: trip2._id,
      label: 'Polarized Sunglasses & Sunscreen SPF 50',
      isPacked: true,
      category: 'Essentials',
    });

    console.log('========================================================');
    console.log('  Database seeding completed successfully!');
    console.log('  Test Users created:');
    console.log('    1. alice@example.com   | Password: password123 (Owner of Tokyo trip)');
    console.log('    2. bob@example.com     | Password: password123 (Editor on Tokyo trip)');
    console.log('    3. charlie@example.com | Password: password123 (Viewer on Tokyo trip)');
    console.log('========================================================');

    await disconnectDB();
    process.exit(0);
  } catch (error) {
    console.error('[SEED] Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
