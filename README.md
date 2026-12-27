# Osaka Group - Official Digital Experience

Welcome to the official online platform and e-commerce portal for **Osaka Group**. Built with modern web technologies and backed by **PostgreSQL**, this platform serves as the digital front door for Osaka's premium electronics—including Televisions, Fans, and Cookers.

## 🌟 Key Features

*   **Interactive Showroom**: Browse products by category (TV, Fan, Cooker) with fluid animations powered by Framer Motion.
*   **Detailed Product Views**: Instant-load modals with comprehensive specifications, pricing, and 1-click sharing functionality (deep linking included).
*   **Seamless Conversions**: Direct integration with WhatsApp and Phone endpoints for immediate expert consultation and order placement.
*   **PostgreSQL Backend**: Powered by PostgreSQL (`pg`) with Next.js API routes for products, product types, hero banners, gallery, and admin statistics.
*   **Integrated Admin Dashboard**: Secure, JWT cookie-authenticated operations dashboard (`/osaka-ops`) for managing products, hero banners, and gallery assets with local image uploads.
*   **Fully Responsive**: Crafted to provide a premium experience across mobile, tablet, and desktop.

## 🚀 Tech Stack

- **Framework**: [Next.js](https://nextjs.org/) (App Router)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Animations**: [Framer Motion](https://www.framer.com/motion/)
- **Database**: [PostgreSQL](https://www.postgresql.org/) (`pg`)
- **Authentication**: Signed HTTP-only JWT sessions (`jose`) + `bcryptjs` password hashing
- **Icons**: [Lucide React](https://lucide.dev/)
- **Components**: UI primitives via shadcn/ui & Radix UI

## 🛠️ Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Setup
Copy `.env.example` to `.env.local` and configure your PostgreSQL connection and admin secrets:

```env
# PostgreSQL Connection
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/osaka_television
DATABASE_SSL=false

# Session & Admin Auth
SESSION_SECRET=your-long-random-session-secret
ADMIN_REGISTRATION_KEY=your-admin-registration-key
ADMIN_EMAILS=admin@osakagroup.com
```

### 3. Initialize the PostgreSQL Database
Create the database tables using the included init script (or run `db/schema.sql` directly via `psql`):
```bash
npm run db:init
```

### 4. Run the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.
To create your first admin account, visit `/osaka-ops/signup-internal` and enter your `ADMIN_REGISTRATION_KEY`, then log in at `/osaka-ops`.

## 🏗️ Project Structure

- `/app`: Next.js App Router pages, including the storefront (`/`), admin dashboard (`/osaka-ops`), and PostgreSQL API routes (`/api/*`).
- `/components`: Reusable UI components (`Navbar`, `Footer`, `HeroCarousel`, `TVCard`, etc.).
- `/db`: PostgreSQL schema (`schema.sql`) and initialization script (`init.mjs`).
- `/lib`: Database pool (`db.ts`), JWT session auth (`auth.ts`), upload storage helpers (`uploads.ts`), and utilities.
- `/public`: Static assets like images and branding.

---
*Developed for Osaka Group - Reliable • Genuine • Verified*
