# ShareMeal - Food Donation & Distribution Platform

## Overview

ShareMeal is a web application that connects individual donors (home and restaurant), volunteers, and NGOs to facilitate food donation and reduce waste. The platform enables food providers to post available donations, volunteers to coordinate pickups, and organizations to receive food for distribution to those in need. The application features role-based dashboards with donor-type-specific routing, real-time donation tracking, and map-based location services.

## Recent Changes (November 11, 2025)

- **Restaurant Donors Dashboard Consolidation**: Restaurant donors now use the same `/dashboard` route as NGOs instead of a separate RestaurantDashboard
- **Removed RestaurantDashboard**: The separate restaurant-specific dashboard portal has been deleted
- **Unified Dashboard Experience**: All restaurant donors are redirected to `/dashboard` after login/registration
- **Volunteer Dashboard**: Comprehensive volunteer portal with 5 tabs (Available Pickups, My Assignments, Map View, Schedule, Impact)

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- React 18 with TypeScript for type-safe component development
- Vite as the build tool and dev server for fast development experience
- Wouter for lightweight client-side routing instead of React Router
- Path aliases configured (`@/`, `@shared/`, `@assets/`) for clean imports

**UI Component Strategy**
- Radix UI primitives for accessible, unstyled components (dialogs, dropdowns, tabs, etc.)
- shadcn/ui design system with custom theming in "new-york" style
- Tailwind CSS for utility-first styling with custom design tokens
- Theme system supporting light/dark modes with CSS custom properties
- Typography using Inter (UI/body) and Poppins (headings) from Google Fonts

**State Management**
- TanStack Query (React Query) for server state management and caching
- Query client configured with custom fetch wrapper for API requests
- Session-based authentication state managed through `/api/auth/me` endpoint
- Local component state using React hooks for UI interactions

**Design Philosophy**
- Material Design principles inspired by food delivery apps (DoorDash, Uber Eats)
- Mobile-first responsive design with bottom navigation for mobile devices
- Role-specific visual patterns and color coding (donors/home: baby pink, donors/restaurant: orange, volunteers: orange-brown, NGOs: purple)
- Action-oriented UI with clear CTAs and status indicators

### Backend Architecture

**Server Framework**
- Express.js for HTTP server and API routing
- Node.js runtime with ES modules (type: "module")
- Session management using iron-session with secure cookie-based authentication
- Custom middleware for request logging and JSON response capturing

**Authentication System**
- Argon2 for password hashing (more secure than bcrypt)
- Session-based authentication with configurable cookie options, including donorType in session for donors
- Role-based access control supporting three user roles: donor, ngo, volunteer
- Donor role subdivided into two types: home (individual donors) and restaurant (commercial food donors)
- Protected routes enforced on both frontend (ProtectedRoute component with role and donorType guards) and backend

**API Design**
- RESTful API structure with `/api` prefix
- Centralized route registration in `routes.ts`
- Separated auth routes (`/api/auth`) for registration, login, and session management
- Zod schemas for request validation with detailed error messages via zod-validation-error

**Database Layer**
- Drizzle ORM for type-safe database operations
- PostgreSQL as the primary database (via Neon serverless driver with WebSocket support)
- Schema-first design with TypeScript inference
- Database abstraction through storage interface (IStorage) for testability

**Data Models**
- Users table with polymorphic fields supporting different role requirements
- Donor-specific fields: donorType (home/restaurant) - required for all donors
- NGO-specific fields: organizationName, registrationNumber
- Volunteer-specific fields: volunteerType (student/individual)
- All sensitive data (passwordHash) excluded from client responses via SafeUser type
- Zod validation enforces role-specific field requirements (e.g., donorType required when role=donor)

### External Dependencies

**Database**
- PostgreSQL via Neon serverless driver (@neondatabase/serverless)
- WebSocket support for serverless connection pooling
- Connection pooling managed through Neon's Pool implementation

**Maps Integration**
- Google Maps API integration via @react-google-maps/api (v2.20.7)
- Planned for location-based features: donation proximity search, pickup routing, NGO/restaurant mapping
- MapView component prepared for Google Maps rendering

**Image Handling**
- React Dropzone for drag-and-drop file uploads
- Image preview functionality for donation photos
- Assets stored in `/attached_assets/generated_images/` directory

**Form Management**
- React Hook Form for performant form state management
- @hookform/resolvers for Zod schema integration
- Client-side validation mirroring server-side Zod schemas

**Development Tools**
- Replit-specific plugins: error overlay, cartographer, dev banner
- TypeScript strict mode with path resolution
- Hot module replacement via Vite for rapid development

**Session Storage**
- iron-session for encrypted cookie-based sessions
- Session data includes userId, role, and donorType (for donors)
- 7-day session expiration by default
- Secure cookies in production, httpOnly and sameSite protection

**Security Considerations**
- Environment variable validation (DATABASE_URL, SESSION_SECRET required in production)
- Default development secrets with warnings for production safety
- Password minimum length enforcement (6 characters)
- CSRF protection through sameSite cookie policy

**Deployment Architecture**
- Build process: Vite for frontend, esbuild for backend bundling
- Production mode serves static assets from dist/public
- Database migrations managed via drizzle-kit push command
- Environment-aware configuration (NODE_ENV checks throughout)

## how to run
- npm install
- npm run dev 