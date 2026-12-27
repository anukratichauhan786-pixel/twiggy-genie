
# Twiggy Genie 🍽️

### Your Smart Food Discovery and Ordering Companion

Twiggy Genie is a food discovery and ordering web application built with Next.js. It helps users explore restaurants, discover dishes, manage food preferences, add items to their cart and place demo orders.

## Features

- Restaurant discovery
- Food menu with 3000+ dishes
- Search and cuisine filters
- Vegetarian and Non-Vegetarian preferences
- Jain-friendly food preference
- Allergen filtering
- Budget-based food discovery
- Shopping cart management
- Demo order placement
- Order history
- Genie food assistant chat
- User profile and settings
- REST API endpoints

## Technology Stack

- Next.js
- React
- TypeScript
- Tailwind CSS
- Node.js
- JSON-based food and restaurant data

## Getting Started

Install dependencies:

```bash
npm install
```

Start development server:

```bash
npm run dev
```

Open in browser:

http://localhost:3000

## Production Build

```bash
npm run build
npm run start
```

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/restaurants | Get restaurants |
| GET | /api/menu | Get food menu |
| POST | /api/chat | Chat with Genie |
| POST | /api/auth/login | User login |
| POST | /api/auth/signup | User registration |
| GET/POST | /orders | Manage orders |
| GET | /track-order | Track an order |

## Project Structure

```text
genie-web/
├── app/
│   ├── api/
│   │   ├── auth/
│   │   ├── chat/
│   │   ├── menu/
│   │   └── restaurants/
│   ├── mcp/
│   ├── orders/
│   ├── profile/
│   └── page.tsx
├── data/
│   ├── dishes.json
│   └── restaurants.json
├── lib/
├── public/
└── README.md
```

## Note

This project currently uses demo order functionality. Persistent database storage and real payment gateway integration are not yet configured.

---

**Twiggy Genie – Discover Food. Explore Taste. Enjoy Every Bite!**
