# **Digital Electronics Hub**

![Digital Electronics Hub Banner](https://i.ibb.co/V0BKvdDK/digital-electronics.png)

**Digital Electronics Hub** is a full-stack electronics storefront built with Next.js, MongoDB, and server-side route handlers. Shoppers can browse and search a product catalog, filter by price and brand, view product details, manage a cart and wishlist, and pay through Stripe Checkout. The site also includes blog pages and a catalog-aware AI shopping assistant. Users can register and sign in with email and password or configured OAuth providers. Administrators have a product management workflow and a dashboard containing additional management screens; several of those screens currently display sample data rather than live store records.

---

## 📖 Table of Contents

* [Features](#features)
* [Technology Stack](#technology-stack)
* [Installation](#installation)
* [Configuration (.env)](#configuration-env)
* [Usage](#usage)
* [Authentication](#authentication)
* [Routes](#routes)
* [Live Demo & Repository](#live-demo--repository)

---

## ✨ Features<a id="features"></a>

### 🛍️ Product Catalog

* **Product Listings**: Browse product images, prices, descriptions, availability, and ratings.
* **Pagination**: Move through catalog results page by page.

---

### 🔍 Search and Filter

* **Search Functionality**: Search catalog entries by product name, description, or category.
* **Filters and Sorting**: Filter by price range and brand, and sort by newest, price, or rating.

---

### 🛒 Shopping Cart

* **Add to Cart**: Add multiple items to the cart with quantity options.

---

### ❤️ Wishlist

* **Wishlist Management**: Add or remove products from a wishlist. Guest data is stored locally, and signed-in users can sync wishlist data through the API.

---

### 🔐 Accounts

* **Registration and Sign-In**: Create an account with email and password, or sign in with Google when OAuth credentials are configured. Apple sign-in is configured on the server but is not exposed as a button in the current login and registration forms.

---

### 🧰 Administration

* **Product Management**: Administrators can add products and view, search, filter, and paginate the live catalog in the dashboard. Edit and delete controls are currently presentation-only.
* **Other Dashboard Sections**: Order, user, review, analytics, and content screens are present, but currently show sample data or UI and are not connected to live records.

---

### 🤖 AI Shopping Assistant

* **Catalog-Aware Assistant**: The storefront chat widget sends product questions to a configured model through **OpenRouter** and supplies matching catalog entries for recommendations. Configure `OPENROUTER_API_KEY` and `OPENROUTER_MODEL` to enable it.

---

### 📱 Responsive Design

* **Mobile-Friendly UI**: Storefront layouts adapt to desktop, tablet, and mobile screen sizes.

---

## 🛠️ Technology Stack<a id="technology-stack"></a>

| Category                | Technologies Used                                                             |
| ----------------------- | ----------------------------------------------------------------------------- |
| **Frontend**            | Next.js 16, React 19, Tailwind CSS, shadcn/ui, Radix UI, Swiper                |
| **Backend**             | Next.js App Router Route Handlers, Node.js                                    |
| **Database**            | MongoDB, Mongoose                                                             |
| **Authentication**      | NextAuth.js 4, JWT, OAuth 2.0                                                 |
| **Payment Integration** | Stripe                                                                        |
| **AI Integration**      | OpenRouter API (model selected through configuration)                        |
| **Hosting/Deployment**  | Vercel (Frontend & Backend), MongoDB Atlas                                    |

---

## 🛠 Installation<a id="installation"></a>

### Prerequisites

* **Node.js** (>= 20.19.0)
* **MongoDB Atlas** (or local MongoDB instance)

### Steps

1. **Clone the repository**

   ```bash
   git clone https://github.com/RaiyanJiyon/digital-electronics
   cd digital-electronics
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Set up environment variables** (see `.env.local` below)

4. **Run the development server**

   ```bash
   npm run dev
   ```

---

## ⚙️ Configuration (.env)<a id="configuration-env"></a>

Create a `.env.local` file in the root directory and configure the following:

```env
# MongoDB
MONGODB_URI=your_mongodb_connection_string

# NextAuth Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_nextauth_secret

# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

# Apple OAuth (optional)
APPLE_CLIENT_ID=your_apple_client_id
APPLE_CLIENT_SECRET=your_apple_client_secret

# Stripe Checkout
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key

# AI assistant (optional)
OPENROUTER_API_KEY=your_openrouter_api_key
OPENROUTER_MODEL=your_openrouter_model

# ImgBB image uploads
IMGBB_API_KEY=your_imgbb_api_key
```

Keep `STRIPE_SECRET_KEY`, `OPENROUTER_API_KEY`, and `IMGBB_API_KEY` server-side; do not prefix them with `NEXT_PUBLIC_`. `NEXTAUTH_URL` is used for checkout redirects in production. Image uploads through the admin product form require `IMGBB_API_KEY`.

---

## 🚀 Usage<a id="usage"></a>

### User Flow

1. **Browse Products**: Search and paginate through the catalog, filter by price or brand, and sort results.
2. **View Product Details**: Open a product page for images, description, specifications, availability, and rating.
3. **Use the Cart and Wishlist**: Save products and adjust cart quantities; guest cart and wishlist data are kept locally, with API-backed sync available for signed-in users.
4. **Ask the Assistant**: Get catalog-based product recommendations from the storefront chat widget when OpenRouter is configured.
5. **Pay with Stripe**: Start a hosted Stripe Checkout session from the cart.
6. **Return to the Store**: Stripe redirects to the checkout success route after payment or back to the cart when checkout is canceled. The success route is a return screen; the app does not currently create or persist an order record from the Stripe session.

---

## 🔐 Authentication<a id="authentication"></a>

Digital Electronics Hub uses **NextAuth.js** with email/password credentials and Google OAuth. Registration, credential login, and Google sign-in are available when the required environment variables are set. Apple is configured on the server but is not exposed in the current sign-in UI. Password reset pages are present as UI flows, but they do not currently send or apply reset links.

---

## 📌 Routes<a id="routes"></a>

| Route                  | Description                                                     |
| ---------------------- | --------------------------------------------------------------- |
| `/`                    | Store homepage                                                  |
| `/shop`                | Searchable, filterable, paginated product catalog               |
| `/shop/[id]`           | Product detail page                                             |
| `/feature`             | Featured and highly rated catalog products                      |
| `/cart`                | Cart and Stripe Checkout entry point                            |
| `/wishlist`            | Saved products                                                  |
| `/checkout/success`    | Return screen after successful Stripe Checkout                  |
| `/checkout/cancel`     | Separate cancel page; the current Stripe flow returns to `/cart` instead |
| `/blog`                | Blog listing                                                    |
| `/blog/[id]`           | Blog post                                                       |
| `/login`, `/register`  | Sign in and account registration                                |
| `/forgot-password`, `/reset-password` | Password reset UI, not wired to a reset service |
| `/profile`             | Profile form UI; currently not connected to profile persistence |
| `/track-order`         | Order tracking demo using local sample orders                   |
| `/about`, `/services`, `/contact`, `/policy` | Store information and contact pages          |
| `/dashboard/admin`     | Admin dashboard; product listing and add-product flows use live APIs, other sections use sample data |
| `/api/checkout`        | Creates a Stripe Checkout session                               |
| `/api/assistant`       | Catalog-aware assistant endpoint                                |

---

## 🌍 Live Demo & Repository<a id="live-demo--repository"></a>

* **Live Site:** [Digital Electronics Hub](https://digital-electronics.vercel.app/)
* **GitHub Repository:** [GitHub Link](https://github.com/RaiyanJiyon/digital-electronics)

---

🛒 **Experience seamless shopping with Digital Electronics Hub – now powered by AI!** 🧠💬
