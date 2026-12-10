# 📸 Shoot & Sell (iOS & Android)

**Shoot & Sell** is a modern, cross-platform mobile application built with **React / React Native (Expo)** and powered by **Supabase**. Users can snap photos or upload gallery images of anything they want to sell, add a price and description, and post items immediately for **Direct Sale** or **Timed Auctions**.

---

## 📱 Core Features & The 3 Scrollable Tabs

### 1. 🛍️ Tab 1: The Market Place
- **Scrollable feed** of all active listings from users.
- **Search & Discovery**: Live keyword search across titles, descriptions, and sellers.
- **Filter Pills**: Instant filtering by *All*, *⚡ Live Auctions*, *🏷️ Direct Buy*, or product categories (*Electronics, Fashion, Home & Garden*, etc.).
- **Interactive Listing Cards**: Shows high-res photo, sale type badge, condition, price or current high bid, remaining countdown timer for auctions, and seller info.
- **Bidding & Purchasing Modal**:
  - For auctions: Place bids with quick increment buttons (`+$5`, `+$10`, `+$25`, `+$50`), view leading bidder, and live bid count.
  - For direct sales: One-tap purchase with confirmation.

### 2. 📷 Tab 2: Camera & Sell
- **Device Camera Integration**: Snap pictures directly of any product using `expo-image-picker` / camera.
- **Photo Gallery Upload**: Alternative option to select existing photos from the user's photo library.
- **Image Preview & Controls**: Retake or switch photos before publishing.
- **Format Toggle**:
  - **Direct Sale (Fixed Price)**: Set exact "Buy Now" price.
  - **Timed Auction**: Set starting bid price and duration (24h, 3 days, 5 days, 7 days).
- **Product Title & Short Description**: Full text input with character counters and clear placeholders.
- **Item Categorization & Condition**: Choose from New, Like New, Good, Fair, and 8+ item categories.
- **One-tap Publishing**: Publishes to the Supabase database (and local cache) and immediately showcases the item on The Market Place feed.

### 3. 👤 Tab 3: Profile & Settings
- **Seller Identity**: Avatar, username, seller rating (e.g. 4.95 ★), member since date, and bio.
- **Seller Stats**: Track total sales, active listings count, and active bids placed.
- **Tabbed Views**:
  - **My Listings**: Displays items you've posted with *ACTIVE* or *SOLD* status badges.
  - **My Bids**: History of all bids placed on auctions.
  - **Supabase Database Settings**: Live configuration screen where you can paste your Supabase Project URL and Anon API Key with live connection testing!

---

## 🗄️ Supabase Database Setup

A complete SQL schema is pre-configured in [`supabase/schema.sql`](./supabase/schema.sql).

### 1-Click Setup Instructions:
1. Open your [Supabase Dashboard](https://supabase.com/dashboard).
2. Go to the **SQL Editor** (`/sql`).
3. Open [`supabase/schema.sql`](./supabase/schema.sql), copy its contents, paste them into the SQL Editor, and click **Run**.
   - This creates the `listings` table and `bids` table with Row Level Security (RLS) policies and seed items.
4. Go to **Storage** -> Click **New Bucket**:
   - Bucket Name: `listing-images`
   - Set **Public bucket**: `ON` (Allows image URLs to be displayed across devices).
5. In your Supabase Project Settings -> **API**:
   - Copy your **Project URL** and **anon public key**.
   - You can enter them either in a `.env` file or directly in the app under **Profile -> Supabase**!

> **Note**: Even before connecting Supabase, Shoot & Sell includes automatic local persistence and rich initial seed items so you can test all features right away.

---

## 🚀 Running the App

### Requirements:
- Node.js (v18+)
- [Expo Go app](https://expo.dev/go) installed on your physical iPhone (App Store) or Android (Google Play Store), OR an emulator / web browser.

### Start the Development Server:
```bash
npm start
```

### Run on iOS:
```bash
npm run ios
# Or scan the QR code displayed in the terminal using the Camera app / Expo Go on your iPhone
```

### Run on Android:
```bash
npm run android
# Or scan the QR code displayed in the terminal using Expo Go on your Android device
```

### Run in Web Browser (Instant Preview):
```bash
npm run web
```

