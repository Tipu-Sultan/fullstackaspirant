import mongoose from 'mongoose'
import { connectDatabase } from './config/database'
import { Showcase } from './models/showcase'

const projects = [
  ['Foodlio', 'Next.js, TypeScript, MongoDB, Zustand', 'Browse restaurants, track delivery progress and reorder favourite meals.', 'foodlio'],
  ['Aerobook', 'Vite, Express, MySQL, Razorpay', 'Compare flights, select available seats and manage paid bookings.', 'aerobook'],
  ['CaBike', 'Next.js, Tailwind CSS', 'Compare cars and bikes and reach sellers directly through vehicle listings.', 'cabike'],
  ['FastCart', 'PHP, MySQL, AJAX, Razorpay', 'An online shop with live cart updates, checkout and an administration panel.', ''],
  ['Zimeshare', 'Laravel, Blade, MySQL', 'A client management dashboard for managing records, access and reporting.', ''],
  ['Edunify', 'Next.js, MongoDB, NextAuth', 'Compare schools by fees, board and facilities, then submit an application.', 'edunify'],
  ['HiringCraft', 'MERN, Redux Toolkit, Socket.IO', 'A job board with applications and live conversations between candidates and employers.', 'hiringcraft'],
  ['CafeBite', 'MERN, Redux, Razorpay', 'Order meals online and manage menus, staff attendance and restaurant revenue.', 'cafebite'],
  ['UPPCR', 'MERN, Redux', 'A records management project exploring unique identifiers and linked case histories.', 'uppcr'],
  ['Traveller', 'MERN, Razorpay, Cloudinary', 'Search itineraries, select dates, book a trip and receive invoices by email.', 'travellercom'],
  ['Deenify', 'Next.js, MongoDB, Tailwind CSS', 'Quran recitations, translations, Hadith and daily prayer times in one web app.', 'deenify'],
  ['Peopulse', 'Next.js, Socket.IO, Cloudinary', 'A social platform with profiles, posts, friend requests and live messaging.', 'peopulse']
]

async function seed() {
  await connectDatabase()
  await Showcase.init()
  let inserted = 0
  for (const [title, stack, description, demo] of [...projects].reverse()) {
    const seedKey = 'portfolio-' + title.toLowerCase()
    const now = new Date()
    const result = await Showcase.updateOne({ seedKey }, {
      $setOnInsert: {
        kind: 'projects', title, stack, description, published: true,
        url: demo ? 'https://' + demo + '.vercel.app/' : '',
        createdAt: now, updatedAt: now, removed: false, __v: 0
      }
    }, { upsert: true, timestamps: false })
    inserted += result.upsertedCount
  }
  console.log('Inserted', inserted, 'projects. Verified', await Showcase.countDocuments({
    seedKey: { $in: projects.map(([name]) => 'portfolio-' + name.toLowerCase()) }
  }), 'seed entries.')
}

seed().catch(error => {
  console.error('Project seed failed:', error.name, error.code || '')
  process.exitCode = 1
}).finally(() => mongoose.disconnect())
