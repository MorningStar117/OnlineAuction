export type SaleType = 'fixed' | 'auction';

export type ItemCondition = 'New' | 'Like New' | 'Good' | 'Fair';

export type ItemCategory = 
  | 'Electronics'
  | 'Fashion & Apparel'
  | 'Collectibles & Art'
  | 'Home & Garden'
  | 'Motors & Vehicles'
  | 'Sports & Outdoors'
  | 'Books & Media'
  | 'Other';

export interface Listing {
  id: string;
  title: string;
  description: string;
  price: number; // For fixed price: sell price; For auction: current bid or starting bid
  sale_type: SaleType;
  starting_bid?: number;
  current_bid?: number;
  highest_bidder?: string;
  bid_count: number;
  auction_end_time?: string; // ISO string
  image_url: string;
  seller_id: string;
  seller_name: string;
  seller_avatar?: string;
  category: ItemCategory;
  condition: ItemCondition;
  status: 'active' | 'sold' | 'ended';
  created_at: string;
}

export interface Bid {
  id: string;
  listing_id: string;
  bidder_id: string;
  bidder_name: string;
  amount: number;
  created_at: string;
}

export interface UserProfile {
  id: string;
  name: string;
  username: string;
  avatar_url: string;
  email: string;
  bio: string;
  rating: number;
  total_sales: number;
  active_listings_count: number;
  joined_date: string;
}

