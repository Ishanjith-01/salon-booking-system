# Salon Booking System

A modern appointment booking system for hair salons built with **Next.js**, **TypeScript**, **Firebase**, and **Tailwind CSS**.

## Project Structure (MVC Architecture)

```
src/
├── app/                    # Next.js App Router (pages & routes)
│   ├── (auth)/            # Auth pages (login, signup)
│   ├── admin/             # Admin dashboard
│   ├── booking/           # Booking flow
│   ├── dashboard/         # User dashboard
│   └── services/          # Services listing
│
├── backend/               # Backend Logic (MVC - Model & Controller layers)
│   ├── config/            # Configuration files
│   │   ├── firebase.ts    # Firebase initialization
│   │   └── constants.ts   # App constants
│   ├── models/            # Data Models & Type Definitions
│   │   ├── index.ts       # Base types (User, etc.)
│   │   ├── booking.model.ts
│   │   ├── service.model.ts
│   │   └── stylist.model.ts
│   ├── controllers/       # Business Logic
│   │   ├── auth.controller.ts
│   │   └── admin.controller.ts
│   └── services/          # External Service Integrations
│       ├── email.service.ts
│       ├── firestore.service.ts
│       └── filters.service.ts
│
└── frontend/              # Frontend (MVC - View layer)
    ├── components/        # Reusable React Components
    │   ├── ui/           # Basic UI (Button, Card, Container)
    │   ├── layout/       # Layout components (Header, Footer)
    │   └── features/     # Feature components (BookingForm, etc.)
    ├── views/            # Page-level view components
    ├── hooks/            # Custom React hooks
    ├── context/          # React Context providers
    ├── utils/            # Utility functions
    └── styles/           # Global CSS styles

public/                    # Static assets (images, icons)
```

## MVC Architecture Overview

### Model (backend/models/)
- **Purpose**: Data structures, interfaces, and type definitions
- **Files**: booking.model.ts, service.model.ts, stylist.model.ts
- **Contains**: TypeScript interfaces, data validation, CRUD operations

### View (frontend/)
- **Purpose**: UI presentation and user interaction
- **Files**: components/, views/, styles/
- **Contains**: React components, layouts, styling

### Controller (backend/controllers/)
- **Purpose**: Business logic and orchestration
- **Files**: auth.controller.ts, admin.controller.ts
- **Contains**: Authentication logic, admin operations, data processing

## Import Path Aliases

```typescript
// Backend imports
import { db } from '@/backend/config/firebase';
import { Booking } from '@/backend/models/booking.model';
import { loginUser } from '@/backend/controllers/auth.controller';
import { sendEmail } from '@/backend/services/email.service';

// Frontend imports
import { Button, Card } from '@/frontend/components/ui';
import { Header } from '@/frontend/components/layout';
import { BookingForm } from '@/frontend/components/features';
import { useAuth } from '@/frontend/hooks/useAuth';
```

## Configuration Files Explained

### `next.config.ts`
Next.js configuration. Currently enables React Compiler for performance optimization.

### `tsconfig.json`
TypeScript compiler options. Sets `@/*` alias for cleaner imports (e.g., `@/components` instead of `../../../components`).

### `tailwind.config.ts`
Tailwind CSS customization (colors, fonts, spacing). Default Next.js setup with Tailwind 4.

### `postcss.config.mjs`
PostCSS configuration for processing CSS. Used by Tailwind to inject its utilities.

### `.env.local`
**SECRET** - Store Firebase credentials here (never commit to git). Copy from `.env.example`.

## Key Packages

- **next** - React framework with SSR/SSG
- **firebase** - Backend: Authentication & Firestore database
- **date-fns** - Date manipulation and formatting
- **clsx + tailwind-merge** - Smart Tailwind class merging

## Getting Started

1. Copy `.env.example` to `.env.local` and add Firebase credentials
2. Run: `npm run dev`
3. Visit: `http://localhost:3000`

## Next Steps

Proceed to STEP 2: Firebase Setup when ready.
