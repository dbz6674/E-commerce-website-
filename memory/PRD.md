# trendsmyshop - Product Requirements Document

## Original Problem Statement
Build "trendsmyshop" — a next-generation e-commerce platform for digital and electronic goods with a premium, tech-focused design. Indian market targeting with INR pricing and Cash on Delivery.

## Architecture
- **Frontend**: React + Tailwind CSS (port 3000)
- **Backend**: FastAPI (port 8001)
- **Database**: MongoDB
- **Auth**: JWT httpOnly cookies (bcrypt + PyJWT)
- **Design**: Dark mode default, electric blue (#0066FF) accents, Outfit/IBM Plex Sans/JetBrains Mono fonts

## User Personas
1. **Customer** - Browse products, add to cart, place COD orders, track orders
2. **Admin** - Manage products (CRUD), manage orders (status updates), view analytics

## What's Been Implemented (Apr 24, 2026)

### Backend
- Full JWT auth (register, login, logout, me, refresh) with brute force protection
- Product CRUD endpoints (admin-protected create/update/delete)
- Cart-agnostic (client-side cart, server validates on checkout)
- Order management (create with COD, user orders, admin orders, status updates)
- Admin stats endpoint (revenue, order breakdown)
- Auto-seed: 6 dummy products + admin user
- MongoDB indexes on all key fields

### Frontend
- Homepage: Hero with background image, featured products grid, marquee, value props
- Products page: Full catalog with search, category filters, pagination
- Product detail: Image, description, quantity selector, add-to-cart
- Cart: Full cart management (add/remove/update), localStorage persistence
- Checkout: Shipping form, COD confirmation, order placement
- Auth: Login/Register pages with error handling
- Orders: Order history with status badges
- Admin: Dashboard with stats, product CRUD dialog, order management with status updates
- Header: Glassmorphism, cart sheet, user dropdown, theme toggle
- Dark/Light mode toggle
- Responsive design

### Phase 2 Updates (Apr 24, 2026)
- Checkout page redesigned: 3 numbered sections (Customer Details, Shipping Address, Payment Method with COD selected)
- Order confirmation shows delivery details (name, phone, full address)
- CSV export on Orders page (customer) and Admin orders tab
- No email verification — clean registration flow

### Phase 3 Updates (Apr 24, 2026)
- Product image upload: Admin can upload images from device (cloud-hosted via Emergent Object Storage)
- Upload supports JPEG, PNG, WebP, GIF up to 5MB
- Images served via /api/files/{path} with Cache-Control headers
- Admin form: drag-and-drop upload area + URL fallback option
- Backend: POST /api/upload/image + GET /api/files/{path:path}

### Testing
- Backend: 100% pass rate (all endpoints including upload/serve)
- Frontend: 100% pass rate (all flows verified)

## Prioritized Backlog

### P0 (Critical)
- All core e-commerce flows implemented ✅

### P1 (High Priority - Next Phase)
- Product image upload (Object Storage integration)
- Email notifications for order confirmation
- Password reset flow
- Razorpay payment integration (as per user's initial preference)

### P2 (Medium Priority)
- AI-powered product recommendations
- Dynamic pricing engine
- Product reviews and ratings
- Wishlist functionality
- Advanced search with filters (price range, ratings)

### P3 (Low Priority)
- Google OAuth via Emergent Auth
- Order tracking with delivery status updates
- Inventory management alerts
- Customer analytics dashboard
- Multi-language support (Hindi/English)
