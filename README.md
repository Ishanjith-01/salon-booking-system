# 💇 Salon Booking System - Complete Setup Guide

A modern salon appointment booking system built with **Next.js 16**, **TypeScript**, **Firebase**, and **Tailwind CSS**.

---

## 📋 Table of Contents

1. [Project Overview](#-project-overview)
2. [Prerequisites](#-prerequisites)
3. [Step 1: Firebase Setup](#-step-1-firebase-setup)
4. [Step 2: Environment Configuration](#-step-2-environment-configuration)
5. [Step 3: Seed Sample Data](#-step-3-seed-sample-data)
6. [Step 4: Run the Application](#-step-4-run-the-application)
7. [Step 5: Test the Features](#-step-5-test-the-features)
8. [Optional: Email Notifications](#-optional-email-notifications)
9. [Project Architecture](#-project-architecture)
10. [Troubleshooting](#-troubleshooting)

---

## 🎯 Project Overview

### Features
- ✅ User authentication (signup, login, logout)
- ✅ Browse salon services
- ✅ Book appointments with date/time selection
- ✅ View upcoming and past appointments
- ✅ Cancel bookings
- ✅ Admin dashboard (manage services, stylists, view all bookings)
- ✅ Customer reviews and ratings
- ✅ Service filtering and search
- ✅ Email notifications (optional)

### Tech Stack
| Technology | Version | Purpose |
|------------|---------|---------|
| Next.js | 16.1.1 | React framework |
| TypeScript | 5.x | Type safety |
| Firebase | 11.x | Auth + Database |
| Tailwind CSS | 4.x | Styling |
| React | 19.x | UI library |

---

## ✅ Prerequisites

Before starting, make sure you have:

- [ ] **Node.js 18+** installed → [Download](https://nodejs.org/)
- [ ] **npm** or **yarn** package manager
- [ ] **Google Account** for Firebase
- [ ] **Code Editor** (VS Code recommended)

Verify Node.js installation:
```bash
node --version  # Should show v18.x or higher
npm --version   # Should show 9.x or higher
```

---

## 🔥 Step 1: Firebase Setup

### 1.1 Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **"Create a project"**
3. Enter project name: `salon-booking-system`
4. Disable Google Analytics (optional for development)
5. Click **"Create project"**

### 1.2 Enable Authentication

1. In Firebase Console, go to **Build → Authentication**
2. Click **"Get started"**
3. Go to **"Sign-in method"** tab
4. Enable **"Email/Password"** provider
5. Click **"Save"**

### 1.3 Create Firestore Database

1. Go to **Build → Firestore Database**
2. Click **"Create database"**
3. Select **"Start in test mode"** (for development)
4. Choose your region (closest to your users)
5. Click **"Enable"**

### 1.4 Get Firebase Configuration

1. Go to **Project Settings** (gear icon)
2. Scroll to **"Your apps"** section
3. Click **Web icon** (`</>`) to add a web app
4. Register app name: `salon-booking-web`
5. **DO NOT** check "Firebase Hosting"
6. Click **"Register app"**
7. **Copy the configuration values** - you'll need these next!

Your config will look like this:
```javascript
const firebaseConfig = {
  apiKey: "AIzaSy...",
  authDomain: "salon-booking-system.firebaseapp.com",
  projectId: "salon-booking-system",
  storageBucket: "salon-booking-system.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123"
};
```

---

## ⚙️ Step 2: Environment Configuration

### 2.1 Configure Environment Variables

Open the `.env.local` file in the project root and fill in your Firebase values:

```env
# Firebase Configuration (REQUIRED)
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key_here
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id

# Admin Email (the email you'll use to sign up as admin)
NEXT_PUBLIC_ADMIN_EMAIL=your-admin-email@example.com

# EmailJS Configuration (OPTIONAL - for email notifications)
NEXT_PUBLIC_EMAILJS_SERVICE_ID=
NEXT_PUBLIC_EMAILJS_TEMPLATE_CONFIRMATION=
NEXT_PUBLIC_EMAILJS_TEMPLATE_REMINDER=
NEXT_PUBLIC_EMAILJS_TEMPLATE_CANCELLATION=
NEXT_PUBLIC_EMAILJS_PUBLIC_KEY=
```

### 2.2 Example Configuration

Here's what your filled `.env.local` might look like:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyB1234567890abcdefg
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=salon-booking-system.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=salon-booking-system
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=salon-booking-system.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789012
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789012:web:abcdef123456

NEXT_PUBLIC_ADMIN_EMAIL=admin@mysalon.com
```

---

## 🌱 Step 3: Seed Sample Data

You need to add sample services and stylists to your Firestore database.

### 3.1 Add Services Collection

1. Go to **Firebase Console → Firestore Database**
2. Click **"Start collection"**
3. Collection ID: `services`
4. Add these documents (click "Add document" for each):

**Document 1:**
```
id: (auto-generate)
name: "Haircut"
description: "Professional haircut and styling"
price: 35
duration: 45
image: "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=400"
```

**Document 2:**
```
id: (auto-generate)
name: "Hair Coloring"
description: "Full color treatment with premium products"
price: 85
duration: 120
image: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=400"
```

**Document 3:**
```
id: (auto-generate)
name: "Blowout & Styling"
description: "Wash, blow dry, and professional styling"
price: 45
duration: 60
image: "https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?w=400"
```

**Document 4:**
```
id: (auto-generate)
name: "Keratin Treatment"
description: "Smoothing keratin treatment for frizz-free hair"
price: 150
duration: 180
image: "https://images.unsplash.com/photo-1519699047748-de8e457a634e?w=400"
```

**Document 5:**
```
id: (auto-generate)
name: "Highlights"
description: "Partial or full highlights"
price: 120
duration: 150
image: "https://images.unsplash.com/photo-1492106087820-71f1a00d2b11?w=400"
```

### 3.2 Add Stylists Collection

1. Click **"Start collection"** again
2. Collection ID: `stylists`
3. Add these documents:

**Stylist 1:**
```
id: (auto-generate)
name: "Sarah Johnson"
email: "sarah@salon.com"
phone: "555-0101"
specializations: ["Hair Cut", "Coloring", "Highlights"]
bio: "10 years of experience in modern styling techniques"
image: "https://images.unsplash.com/photo-1580618672591-eb180b1a973f?w=400"
rating: 4.8
totalReviews: 127
yearsExperience: 10
available: true
createdAt: (timestamp - click the clock icon)
```

**Stylist 2:**
```
id: (auto-generate)
name: "Michael Chen"
email: "michael@salon.com"
phone: "555-0102"
specializations: ["Hair Cut", "Styling", "Perms"]
bio: "Specialist in classic and contemporary cuts"
image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400"
rating: 4.9
totalReviews: 95
yearsExperience: 8
available: true
createdAt: (timestamp)
```

**Stylist 3:**
```
id: (auto-generate)
name: "Emma Rodriguez"
email: "emma@salon.com"
phone: "555-0103"
specializations: ["Coloring", "Keratin Treatment", "Extensions"]
bio: "Color specialist with training in Paris"
image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400"
rating: 4.7
totalReviews: 83
yearsExperience: 6
available: true
createdAt: (timestamp)
```

---

## 🚀 Step 4: Run the Application

### 4.1 Install Dependencies

If you haven't already, install project dependencies:

```bash
npm install
```

### 4.2 Start Development Server

```bash
npm run dev
```

### 4.3 Open the Application

Open your browser and go to:
```
http://localhost:3000
```

You should see the salon homepage with the Hero section and Features!

---

## 🧪 Step 5: Test the Features

### 5.1 Create a Test Account

1. Click **"Get Started"** or **"Sign Up"**
2. Fill in your details:
   - Name: `Test User`
   - Email: `test@example.com`
   - Password: `password123`
3. Click **"Sign Up"**

### 5.2 Create Admin Account

1. Sign out if logged in
2. Sign up with the **exact email** you set in `NEXT_PUBLIC_ADMIN_EMAIL`
3. This account will have admin access

### 5.3 Test Customer Flow

1. **Browse Services:** Go to `/services` page
2. **Book Appointment:**
   - Click "Book Now" on any service
   - Select a date
   - Select a time slot
   - Choose a stylist
   - Fill in your details
   - Confirm booking
3. **View Appointments:** Go to `/dashboard`
4. **Cancel Booking:** Click "Cancel" on any upcoming appointment

### 5.4 Test Admin Flow

1. Log in with your admin email
2. Go to `/admin` page
3. Test these features:
   - **All Appointments:** View and manage all bookings
   - **Manage Services:** Add, edit, delete services
   - **Manage Stylists:** Add, edit, delete stylists
   - **Customers:** View all customers and their booking history
   - **Analytics:** View business statistics

---

## 📧 Optional: Email Notifications

To enable email confirmations, set up EmailJS:

### 6.1 Create EmailJS Account

1. Go to [EmailJS](https://www.emailjs.com/)
2. Sign up for free account
3. Create an email service (Gmail, Outlook, etc.)
4. Create email templates for:
   - Booking confirmation
   - Appointment reminder
   - Cancellation notice

### 6.2 Configure Templates

**Confirmation Template Variables:**
```
{{to_name}} - Customer name
{{to_email}} - Customer email
{{service_name}} - Service booked
{{appointment_date}} - Date
{{appointment_time}} - Time
{{stylist_name}} - Stylist name
{{price}} - Service price
```

### 6.3 Update Environment Variables

Add your EmailJS credentials to `.env.local`:

```env
NEXT_PUBLIC_EMAILJS_SERVICE_ID=service_xxxxxx
NEXT_PUBLIC_EMAILJS_TEMPLATE_CONFIRMATION=template_confirm
NEXT_PUBLIC_EMAILJS_TEMPLATE_REMINDER=template_remind
NEXT_PUBLIC_EMAILJS_TEMPLATE_CANCELLATION=template_cancel
NEXT_PUBLIC_EMAILJS_PUBLIC_KEY=your_public_key
```

---

## 🏗️ Project Architecture

This project follows **MVC (Model-View-Controller)** architecture:

```
src/
├── app/                          # Next.js App Router (Pages)
│   ├── (auth)/                   # Auth pages (login, signup)
│   ├── admin/                    # Admin dashboard
│   ├── booking/                  # Booking flow
│   ├── dashboard/                # User dashboard
│   ├── services/                 # Services listing
│   ├── layout.tsx                # Root layout
│   └── page.tsx                  # Homepage
│
├── backend/                      # Backend Logic
│   ├── config/                   # Configuration
│   │   ├── firebase.ts           # Firebase initialization
│   │   └── constants.ts          # App constants
│   ├── models/                   # Data Models & Types
│   │   ├── booking.model.ts      # Booking operations
│   │   ├── service.model.ts      # Service operations
│   │   └── stylist.model.ts      # Stylist operations
│   ├── controllers/              # Business Logic
│   │   ├── admin.controller.ts   # Admin operations
│   │   └── auth.controller.ts    # Auth operations
│   └── services/                 # External Services
│       ├── email.service.ts      # Email notifications
│       ├── firestore.service.ts  # Database operations
│       └── filters.service.ts    # Search & filtering
│
└── frontend/                     # Frontend Components
    ├── components/
    │   ├── ui/                   # Base UI (Button, Card, etc.)
    │   ├── layout/               # Layout (Header, Footer)
    │   └── features/             # Feature components
    ├── views/                    # Page-level views
    ├── hooks/                    # Custom React hooks
    ├── context/                  # React Context providers
    ├── utils/                    # Utility functions
    └── styles/                   # CSS styles
```

---

## 🔧 Troubleshooting

### Common Issues

#### "Firebase: Error (auth/configuration-not-found)"
- Check your `.env.local` values are correct
- Restart the dev server after changing `.env.local`

#### "Permission denied" in Firestore
- Make sure Firestore is in **test mode**
- Check Firestore Rules in Firebase Console

#### Services/Stylists not showing
- Verify you added data to Firestore
- Check collection names are exactly `services` and `stylists`
- Check browser console for errors

#### Admin page not accessible
- Make sure you signed up with the exact `NEXT_PUBLIC_ADMIN_EMAIL`
- The comparison is case-sensitive

#### Build errors
```bash
# Clear cache and rebuild
rm -rf .next
npm run build
```

### Useful Commands

```bash
# Development
npm run dev

# Production build
npm run build
npm start

# Lint code
npm run lint
```

---

## 🎉 Congratulations!

You've successfully set up the Salon Booking System! 

### Next Steps for Portfolio

1. **Deploy to Vercel:**
   ```bash
   npm install -g vercel
   vercel
   ```

2. **Add to LinkedIn:**
   - Take screenshots of key features
   - Write a project description
   - Include the GitHub repo link
   - Add deployed URL

3. **Customize:**
   - Update salon name and branding
   - Add your own service images
   - Customize color scheme in Tailwind

---

## 📞 Support

If you encounter issues:
1. Check the browser console (F12)
2. Check the terminal for server errors
3. Verify Firebase configuration
4. Make sure all environment variables are set

---

**Built with ❤️ using Next.js, Firebase, and Tailwind CSS**
