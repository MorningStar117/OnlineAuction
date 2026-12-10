import AsyncStorage from '@react-native-async-storage/async-storage';
import { getSupabase } from '../lib/supabase';
import { Listing, Bid, UserProfile } from '../types/marketplace';

const STORAGE_LISTINGS_KEY = 'shoot_and_sell_local_listings';
const STORAGE_BIDS_KEY = 'shoot_and_sell_local_bids';
const STORAGE_PROFILE_KEY = 'shoot_and_sell_user_profile';

export const INITIAL_MOCK_LISTINGS: Listing[] = [
  {
    id: 'mock-1',
    title: 'Vintage Leica M3 Rangefinder Camera',
    description: 'Iconic 35mm rangefinder camera in mint working condition with original 50mm f/2 Summicron lens. Shutter speeds tested and accurate. Smooth advance lever and clean viewfinder.',
    price: 1250,
    sale_type: 'auction',
    starting_bid: 1000,
    current_bid: 1250,
    highest_bidder: 'Alex Carter',
    bid_count: 6,
    auction_end_time: new Date(Date.now() + 48 * 3600 * 1000).toISOString(),
    image_url: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80',
    seller_id: 'user_marcus',
    seller_name: 'Marcus Thorne',
    seller_avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
    category: 'Electronics',
    condition: 'Like New',
    status: 'active',
    created_at: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
  },
  {
    id: 'mock-2',
    title: 'Sony PlayStation 5 Digital Edition + 2 Controllers',
    description: 'Barely used PS5 Digital edition with two DualSense wireless controllers, dual charging dock, and high-speed braided HDMI cable. Comes in original box.',
    price: 380,
    sale_type: 'fixed',
    bid_count: 0,
    image_url: 'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?auto=format&fit=crop&w=800&q=80',
    seller_id: 'user_sarah',
    seller_name: 'Sarah Jenkins',
    seller_avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
    category: 'Electronics',
    condition: 'Like New',
    status: 'active',
    created_at: new Date(Date.now() - 12 * 3600 * 1000).toISOString(),
  },
  {
    id: 'mock-3',
    title: 'Rolex Submariner Date 41mm Ceramic Bezel',
    description: 'Authentic 2022 model, comes with complete box, papers, warranty card, and all original links. Unpolished case with minor desk-diving hairline marks. Certified authentic.',
    price: 9800,
    sale_type: 'auction',
    starting_bid: 8500,
    current_bid: 9800,
    highest_bidder: 'David Miller',
    bid_count: 14,
    auction_end_time: new Date(Date.now() + 18 * 3600 * 1000).toISOString(),
    image_url: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=800&q=80',
    seller_id: 'user_luxury',
    seller_name: 'Luxury Vault',
    seller_avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=150&q=80',
    category: 'Fashion & Apparel',
    condition: 'New',
    status: 'active',
    created_at: new Date(Date.now() - 20 * 3600 * 1000).toISOString(),
  },
  {
    id: 'mock-4',
    title: 'Apple MacBook Pro 14" M3 Pro 18GB/512GB Space Black',
    description: 'Pristine condition MacBook Pro 14 inch with Apple M3 Pro chip. Battery health 100% with only 18 cycles. Includes original 70W MagSafe 3 charger and box.',
    price: 1650,
    sale_type: 'fixed',
    bid_count: 0,
    image_url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80',
    seller_id: 'user_alex',
    seller_name: 'TechUpgrade HQ',
    seller_avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
    category: 'Electronics',
    condition: 'Like New',
    status: 'active',
    created_at: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
  },
  {
    id: 'mock-5',
    title: 'Nike Air Jordan 1 Retro High Chicago 1985 Re-issue (10.5)',
    description: 'Deadstock condition with original packaging, replacement laces, and proof of purchase. Stored in climate-controlled room. 100% verified authentic.',
    price: 420,
    sale_type: 'auction',
    starting_bid: 300,
    current_bid: 420,
    highest_bidder: 'JordanFan_99',
    bid_count: 9,
    auction_end_time: new Date(Date.now() + 72 * 3600 * 1000).toISOString(),
    image_url: 'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=800&q=80',
    seller_id: 'user_kicks',
    seller_name: 'Sneaker Vault',
    seller_avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80',
    category: 'Fashion & Apparel',
    condition: 'New',
    status: 'active',
    created_at: new Date(Date.now() - 8 * 3600 * 1000).toISOString(),
  },
  {
    id: 'mock-6',
    title: 'Mid-Century Modern Eames Style Lounge Chair & Ottoman',
    description: 'High quality walnut veneer with genuine top-grain black Italian leather. Heavy duty aluminum swivel base. Extremely comfortable reading or living room chair.',
    price: 650,
    sale_type: 'fixed',
    bid_count: 0,
    image_url: 'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=800&q=80',
    seller_id: 'user_decor',
    seller_name: 'Urban Living Studio',
    seller_avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
    category: 'Home & Garden',
    condition: 'Good',
    status: 'active',
    created_at: new Date(Date.now() - 36 * 3600 * 1000).toISOString(),
  },
];

export const CURRENT_USER: UserProfile = {
  id: 'current_user_1',
  name: 'Taylor Brooks',
  username: 'taylor_shootsell',
  avatar_url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
  email: 'taylor@shootandsell.app',
  bio: 'Photographer, tech enthusiast & collector. Selling gear to fund new adventures!',
  rating: 4.95,
  total_sales: 18,
  active_listings_count: 2,
  joined_date: 'March 2024',
};

// --- Fetch listings ---
export const fetchAllListings = async (): Promise<Listing[]> => {
  const supabase = getSupabase();

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('listings')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && data && data.length > 0) {
        return data as Listing[];
      }
    } catch (err) {
      console.warn('Error fetching from Supabase, falling back to local storage:', err);
    }
  }

  // Fallback to local storage
  try {
    const json = await AsyncStorage.getItem(STORAGE_LISTINGS_KEY);
    if (json) {
      const parsed: Listing[] = JSON.parse(json);
      if (parsed.length > 0) return parsed;
    }
    // Initialize with mock
    await AsyncStorage.setItem(STORAGE_LISTINGS_KEY, JSON.stringify(INITIAL_MOCK_LISTINGS));
    return INITIAL_MOCK_LISTINGS;
  } catch (e) {
    return INITIAL_MOCK_LISTINGS;
  }
};

// --- Create listing ---
export const createListing = async (newListingData: Omit<Listing, 'id' | 'created_at' | 'status' | 'bid_count'>): Promise<Listing> => {
  const id = 'item_' + Date.now().toString(36) + Math.random().toString(36).substring(2, 6);
  const now = new Date().toISOString();

  const newListing: Listing = {
    ...newListingData,
    id,
    created_at: now,
    status: 'active',
    bid_count: 0,
    current_bid: newListingData.sale_type === 'auction' ? newListingData.starting_bid : undefined,
  };

  const supabase = getSupabase();

  if (supabase) {
    const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
    const session = sessionData.session;
    if (sessionError || !session) {
      throw new Error('You must be logged in to upload a product.');
    }

    const user = session.user;
    const userName = String(user.user_metadata?.name || user.email?.split('@')[0] || CURRENT_USER.name);
    newListing.seller_id = user.id;
    newListing.seller_name = userName;

    let finalImageUrl = newListing.image_url;
    const fileExt = finalImageUrl.split('.').pop()?.split('?')[0] || 'jpg';
    const fileName = `${user.id}/${id}.${fileExt}`;

    if (finalImageUrl.startsWith('file:') || finalImageUrl.startsWith('blob:') || finalImageUrl.startsWith('data:')) {
      const response = await fetch(finalImageUrl);
      const fileData = await response.arrayBuffer();
      const { data: uploadData, error: uploadErr } = await supabase.storage
        .from('listing-images')
        .upload(fileName, fileData, {
          contentType: 'image/jpeg',
          upsert: false,
        });

      if (uploadErr) throw new Error(`Image upload failed: ${uploadErr.message}`);
      if (uploadData) {
        const { data: publicUrlData } = supabase.storage
          .from('listing-images')
          .getPublicUrl(uploadData.path);
        if (publicUrlData?.publicUrl) {
          finalImageUrl = publicUrlData.publicUrl;
          newListing.image_url = finalImageUrl;
        }
      }
    }

    const { id: _localId, created_at: _createdAt, status: _status, bid_count: _bidCount, ...databaseFields } = newListing;
    const { data, error } = await supabase.from('listings').insert([databaseFields]).select().single();
    if (error || !data) throw new Error(error?.message || 'Listing upload failed.');

    await appendLocalListing(data as Listing);
    return data as Listing;
  }

  throw new Error('Supabase is not configured. Product uploads require Supabase.');
};

const appendLocalListing = async (listing: Listing) => {
  try {
    const existing = await fetchAllListings();
    const updated = [listing, ...existing];
    await AsyncStorage.setItem(STORAGE_LISTINGS_KEY, JSON.stringify(updated));
  } catch (err) {
    console.error('Error saving local listing:', err);
  }
};

// --- Place a bid ---
export const placeBid = async (
  listingId: string,
  amount: number,
  bidderName?: string,
  bidderId?: string
): Promise<{ success: boolean; listing?: Listing; message?: string }> => {
  const supabase = getSupabase();
  let authenticatedName = bidderName;
  let authenticatedId = bidderId;

  if (supabase) {
    const { data } = await supabase.auth.getSession();
    if (!data.session) return { success: false, message: 'Please log in to place a bid.' };
    authenticatedId = data.session.user.id;
    authenticatedName = bidderName || String(data.session.user.user_metadata?.name || data.session.user.email?.split('@')[0] || CURRENT_USER.name);
  } else {
    return { success: false, message: 'Supabase is not configured.' };
  }

  const listings = await fetchAllListings();
  const listingIndex = listings.findIndex((item) => item.id === listingId);

  if (listingIndex === -1) {
    return { success: false, message: 'Listing not found.' };
  }

  const currentItem = listings[listingIndex];
  const minRequired = (currentItem.current_bid || currentItem.starting_bid || currentItem.price);

  if (amount <= minRequired) {
    return {
      success: false,
      message: `Your bid must be higher than current bid of $${minRequired.toFixed(2)}`,
    };
  }

  const updatedItem: Listing = {
    ...currentItem,
    current_bid: amount,
    price: amount,
    bid_count: (currentItem.bid_count || 0) + 1,
    highest_bidder: authenticatedName,
  };

  const newBid: Bid = {
    id: 'bid_' + Date.now().toString(36),
    listing_id: listingId,
    bidder_id: authenticatedId!,
    bidder_name: authenticatedName!,
    amount,
    created_at: new Date().toISOString(),
  };

  if (supabase) {
    try {
      await supabase
        .from('listings')
        .update({
          current_bid: amount,
          price: amount,
          bid_count: updatedItem.bid_count,
          highest_bidder: authenticatedName,
        })
        .eq('id', listingId);

      await supabase.from('bids').insert([newBid]);
    } catch (e) {
      console.warn('Supabase bid sync error:', e);
    }
  }

  // Update local storage
  listings[listingIndex] = updatedItem;
  await AsyncStorage.setItem(STORAGE_LISTINGS_KEY, JSON.stringify(listings));

  // Save to local bids history
  try {
    const rawBids = await AsyncStorage.getItem(STORAGE_BIDS_KEY);
    const existingBids: Bid[] = rawBids ? JSON.parse(rawBids) : [];
    await AsyncStorage.setItem(STORAGE_BIDS_KEY, JSON.stringify([newBid, ...existingBids]));
  } catch (err) {
    console.warn('Failed to cache bid:', err);
  }

  return { success: true, listing: updatedItem };
};

// --- Buy now ---
export const updateListing = async (
  listingId: string,
  updates: Partial<Listing>
): Promise<{ success: boolean; listing?: Listing; message?: string }> => {
  const listings = await fetchAllListings();
  const listingIndex = listings.findIndex((item) => item.id === listingId);

  if (listingIndex === -1) {
    return { success: false, message: 'Listing not found.' };
  }

  const supabase = getSupabase();
  if (supabase) {
    try {
      const { error } = await supabase
        .from('listings')
        .update(updates)
        .eq('id', listingId);
      if (error) throw error;
    } catch (e) {
      console.warn('Supabase listing update failed, updating local cache:', e);
    }
  }

  const updatedListing = { ...listings[listingIndex], ...updates };
  listings[listingIndex] = updatedListing;
  await AsyncStorage.setItem(STORAGE_LISTINGS_KEY, JSON.stringify(listings));
  return { success: true, listing: updatedListing };
};

export const deleteListing = async (listingId: string): Promise<{ success: boolean; message?: string }> => {
  const supabase = getSupabase();
  if (supabase) {
    try {
      const { error } = await supabase.from('listings').delete().eq('id', listingId);
      if (error) throw error;
    } catch (e) {
      console.warn('Supabase listing delete failed, updating local cache:', e);
    }
  }

  const listings = await fetchAllListings();
  await AsyncStorage.setItem(
    STORAGE_LISTINGS_KEY,
    JSON.stringify(listings.filter((item) => item.id !== listingId))
  );
  return { success: true };
};

export const buyNow = async (listingId: string): Promise<{ success: boolean; message?: string }> => {
  const listings = await fetchAllListings();
  const listingIndex = listings.findIndex((item) => item.id === listingId);

  if (listingIndex === -1) {
    return { success: false, message: 'Item not found.' };
  }

  const updatedItem: Listing = {
    ...listings[listingIndex],
    status: 'sold',
  };

  const supabase = getSupabase();
  if (supabase) {
    try {
      await supabase
        .from('listings')
        .update({ status: 'sold' })
        .eq('id', listingId);
    } catch (e) {
      console.warn('Supabase buyNow sync error:', e);
    }
  }

  listings[listingIndex] = updatedItem;
  await AsyncStorage.setItem(STORAGE_LISTINGS_KEY, JSON.stringify(listings));
  return { success: true };
};

// --- User Profile ---
export const getUserProfile = async (): Promise<UserProfile> => {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_PROFILE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    // fallback
  }
  return CURRENT_USER;
};

export const updateUserProfile = async (profile: UserProfile): Promise<UserProfile> => {
  await AsyncStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(profile));
  return profile;
};

// --- User's Bids History ---
export const getUserBids = async (userId: string = CURRENT_USER.id): Promise<Bid[]> => {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_BIDS_KEY);
    if (raw) {
      const allBids: Bid[] = JSON.parse(raw);
      return allBids.filter((b) => b.bidder_id === userId);
    }
  } catch (e) {
    console.warn('Failed to get user bids:', e);
  }
  return [];
};

