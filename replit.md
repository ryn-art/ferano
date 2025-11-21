# Elite Memorials - Tombstone Design Platform

## Overview

Elite Memorials is a comprehensive multi-tenant web application for designing and ordering custom tombstones. The platform provides a user-friendly interface for customers to browse premium tombstone designs, customize features, and complete orders. Built as a modern full-stack application, it combines elegant design presentation with robust order management capabilities.

The application serves the funeral services industry by digitizing the tombstone selection and customization process. A unique multi-tenant architecture allows multiple supplier-branded websites (e.g., cpttombstones.co.za, jhbtombstones.co.za) to point to a single backend deployment (d2dmemorial.co.za), each displaying unique branding while sharing payment infrastructure and order management.

### Multi-Tenant Architecture

The system automatically detects which supplier each order came from based on the domain and routes notifications to supplier-specific email addresses. Each supplier can have:
- **Custom Domain**: Including wildcard support for development (*.replit.dev)
- **Brand Colors**: Primary and secondary colors applied dynamically via CSS variables
- **Contact Information**: Supplier-specific email and phone displayed on the site
- **Notification Emails**: Orders and payment confirmations sent to supplier-specific email lists
- **Logo**: Optional custom logo (URL-based)

## Recent Changes

### November 21, 2025
- **Production Database Configuration**: Configured production deployment to use shared PostgreSQL database
  - Development and production environments now share the same DATABASE_URL
  - All 146 migrated orders accessible in both environments
  - ADMIN_TOKEN secret properly configured for production admin access
  - Admin dashboard displays helpful empty states and debugging information

### November 17, 2025
- **GoHighLevel Multi-Memorial Architecture**: Refactored CRM integration to use custom fields approach
  - Changed from API-created opportunities to automation-triggered opportunities
  - Memorial data now stored in contact custom fields with order ID prefix (e.g., `order_{orderId}_deceased_name`)
  - Supports multiple memorials per customer without data overwrites
  - Memorial photo URLs stored in order-specific custom fields
  - Opportunities should be created manually or via GoHighLevel automation based on contact tags
  - Eliminated unreliable v1 API opportunity creation (was returning 404 but creating with wrong data)

### October 31, 2025
- **Memorial Photo Upload to GoHighLevel**: Implemented automatic memorial photo upload to GoHighLevel CRM
  - Photos stored in Replit object storage (public/memorial-photos directory)
  - Signed URLs (7-day expiry) generated via Replit sidecar
  - URLs saved to GoHighLevel Memorial Photo custom field (ID: sxJZD38o6tRfRLCZ42GZ)
  - Non-blocking: Upload failures don't prevent order creation
  - Workaround for GoHighLevel v1 API document upload limitations (no document API permissions)

### October 17, 2025
- **Custom Order ID Format**: Implemented EL-YYMMDD-NNNNN order ID format (e.g., EL-251017-00001) with PostgreSQL advisory locks to prevent race conditions
- **PayFast Multi-Domain Fix**: Updated PayFast payment integration to auto-detect domain from request headers, ensuring payment callbacks work correctly across all supplier domains (d2dmemorial.co.za, shop.elitememorials.co.za, store.elitememorials.co.za)
- **Database Schema**: Removed UUID default from orders.id column to support custom ID format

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
- **API Design**: RESTful API with clear endpoint structure for designs, pricing, orders, and supplier branding
- **Data Storage**: In-memory storage implementation for development, with PostgreSQL-ready schema
- **Validation**: Zod schemas shared between frontend and backend for consistent validation
- **Multi-Tenant Middleware**: Domain detection middleware that identifies supplier from request hostname and attaches branding to request context

### Data Layer
- **ORM**: Drizzle ORM for type-safe database interactions
- **Database**: PostgreSQL with Neon serverless hosting (shared between development and production)
- **Schema Design**: 
  - Tombstone designs with categories, pricing, and features
  - Order management with customer details, memorial information, customizations, and supplier tracking
  - Supplier branding with domain, colors, contact info, and notification emails
  - Pricing structure with base prices and add-on costs
- **Migrations**: Drizzle Kit for database schema management
- **Production Configuration**: 
  - DATABASE_URL secret automatically available in deployed environments
  - Same database used for both development and production to ensure data consistency
  - Production database contains 146 migrated orders from shop.elitememorials.co.za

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
- **Photo Upload**: Customers can upload photos of the deceased (up to 10MB), stored as base64 data URLs
- **Multi-Tenant Order Tracking**: Orders automatically tagged with supplier ID and name based on originating domain
- **Supplier-Specific Notifications**: Email notifications (order placed, payment completed) routed to supplier-specific email lists with uploaded photos attached as email attachments
- **Admin Supplier Management**: Settings page for CRUD operations on supplier branding configurations with file upload support for supplier logos
- **CRM Integration**: GoHighLevel integration for order and customer data synchronization

### GoHighLevel CRM Integration

The system integrates with GoHighLevel CRM using v1 API for contact management with custom fields approach for multi-memorial orders:

**Integration Flow:**
1. **Order Creation** → Creates contact in GoHighLevel with tags and order-specific custom fields
2. **Multiple Memorials** → Each memorial's data stored in custom fields with unique order ID prefix
3. **Payment Status** → Updates contact `payment_status` field and tags
4. **Opportunity Creation** → Manual or via GoHighLevel automation (webhook/tag-based triggers)

**Multi-Memorial Architecture:**
Each customer order creates/updates one contact with memorial data stored in custom fields using the pattern: `order_{orderId}_{fieldName}`

Example for order EL-251117-00001:
- `order_EL-251117-00001_deceased_name`: "John Doe"
- `order_EL-251117-00001_design_id`: "TD-001"
- `order_EL-251117-00001_total_amount`: "15000"

**Contact Custom Fields (Per Order):**

**Customer-Level Fields:**
- `supplier_name`: Name of the supplier processing the order (shared across orders)
- `payment_status`: Current payment status ("pending", "paid", "failed")

**Order-Specific Fields (with prefix `order_{orderId}_`):**
- `deceased_name`: Name of the deceased for the memorial
- `design_id`: Tombstone design code
- `birth_date`: Birth date of the deceased
- `death_date`: Death date of the deceased
- `epitaph`: Memorial inscription text
- `engraved_name`: "Yes" or "No" indicating if name engraving was selected
- `engraving_color`: Color of engraving (gold, silver, etc.)
- `engraved_pillars`: "Yes" or "No" for pillar engraving
- `polished_back`: "Yes" or "No" for polished back
- `delivery_method`: Delivery method selected (factory-pickup, delivery, installation)
- `delivery_address`: Street address for delivery/installation (if applicable)
- `delivery_city`: City for delivery/installation (if applicable)
- `delivery_province`: Province for delivery/installation (if applicable)
- `delivery_postal_code`: Postal code for delivery/installation (if applicable)
- `grave_number`: Grave/plot number (installation only)
- `installation_contact_name`: On-site contact person name (installation only)
- `installation_contact_phone`: On-site contact person phone (installation only)
- `total_amount`: Total order amount in Rand
- `memorial_photo`: Public URL to memorial photo in Replit object storage (if uploaded)

**Contact Tags:**
- `payment pending`: Applied when order is created (payment not yet verified)
- `payment successful`: Applied when payment is completed successfully
- `payment failed`: Applied when payment fails or is cancelled
- `diy memorial`: Applied to all orders (standard tag)
- `retail`: Applied to all orders (standard tag)
- Supplier-specific tag (supplier name as slug, e.g., "d2d-memorial-generic")

**Automation Setup in GoHighLevel:**
1. **Pending Orders**: Trigger on tag `payment pending` → Create opportunity in "Pending" stage
2. **Paid Orders**: Trigger on tag `payment successful` → Move opportunity to "Paid" stage
3. **Failed Orders**: Trigger on tag `payment failed` → Add task for follow-up or send notification

**Key Features:**
- Non-blocking: CRM sync failures don't prevent order creation or payment processing
- Automation-based: Opportunities created by GoHighLevel automations, not direct API calls
- Payment Status Tracking: Dedicated `payment_status` field for clear visibility and automation triggers
- Duplicate Prevention: Stores GoHighLevel contact ID in orders table to prevent duplicate contacts

**Required Environment Variables:**
- `GOHIGHLEVEL_API_KEY`: v1 API key for GoHighLevel authentication
- `GOHIGHLEVEL_LOCATION_ID`: Location ID for the GoHighLevel account
- `GOHIGHLEVEL_MEMORIAL_PHOTO_FIELD_ID`: Custom field ID for Memorial Photo field (sxJZD38o6tRfRLCZ42GZ)

**Database Schema:**
- `orders.gohighlevelContactId`: Stores the GoHighLevel contact ID (nullable)
- `orders.gohighlevelOpportunityId`: Stores the GoHighLevel opportunity ID (nullable, populated by automation)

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