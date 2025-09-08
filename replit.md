# Elite Memorials - Tombstone Design Platform

## Overview

Elite Memorials is a comprehensive web application for designing and ordering custom tombstones. The platform provides a user-friendly interface for customers to browse premium tombstone designs, customize features, and complete orders. Built as a modern full-stack application, it combines elegant design presentation with robust order management capabilities.

The application serves the funeral services industry by digitizing the tombstone selection and customization process, making it accessible to customers while maintaining the dignity and respect required for memorial products.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript for type safety and modern development
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query for server state management and caching
- **UI Components**: Radix UI primitives with shadcn/ui component library
- **Styling**: Tailwind CSS with custom design system featuring granite-inspired color palette
- **Forms**: React Hook Form with Zod validation for robust form handling
- **Build Tool**: Vite for fast development and optimized production builds

### Backend Architecture
- **Runtime**: Node.js with Express.js server framework
- **Language**: TypeScript for consistent type safety across the stack
- **API Design**: RESTful API with clear endpoint structure for designs, pricing, and orders
- **Data Storage**: In-memory storage implementation for development, with PostgreSQL-ready schema
- **Validation**: Zod schemas shared between frontend and backend for consistent validation

### Data Layer
- **ORM**: Drizzle ORM for type-safe database interactions
- **Database**: PostgreSQL with Neon serverless hosting
- **Schema Design**: 
  - Tombstone designs with categories, pricing, and features
  - Order management with customer details, memorial information, and customizations
  - Pricing structure with base prices and add-on costs
- **Migrations**: Drizzle Kit for database schema management

### Design System
- **Color Palette**: Granite-inspired theme with professional grays and gold accents
- **Typography**: Inter for body text, Playfair Display for headings
- **Component Library**: Comprehensive UI components following accessibility best practices
- **Responsive Design**: Mobile-first approach with desktop optimization

### Business Logic
- **Pricing Engine**: Configurable pricing with base costs and customization add-ons
- **Design Categories**: Traditional, Modern, and Custom tombstone classifications
- **Order Flow**: Multi-step process from design selection to order completion
- **Customization Options**: Engraved names, pillars, and polished back features

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: Serverless PostgreSQL database connection
- **drizzle-orm**: Type-safe ORM for database operations
- **@tanstack/react-query**: Server state management and caching
- **wouter**: Lightweight routing library for React
- **zod**: Schema validation for TypeScript

### UI and Styling
- **@radix-ui/***: Comprehensive set of accessible UI primitives
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Type-safe styling variants
- **lucide-react**: Modern icon library

### Form Handling
- **react-hook-form**: Performant form library with minimal re-renders
- **@hookform/resolvers**: Integration between React Hook Form and validation libraries

### Development Tools
- **vite**: Fast build tool and development server
- **typescript**: Static type checking
- **esbuild**: Fast JavaScript bundler for production builds

### Third-Party Services
- **Neon Database**: Serverless PostgreSQL hosting
- **Replit**: Development environment and deployment platform

### Payment Integration (Planned)
- Bank transfer and card payment options configured for South African market
- Pricing in South African Rand (ZAR) with cent-based calculations

The architecture prioritizes type safety, developer experience, and scalability while maintaining a clean separation of concerns between presentation, business logic, and data persistence layers.