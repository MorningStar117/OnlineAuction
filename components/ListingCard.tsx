import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, Dimensions } from 'react-native';
import { Listing } from '../types/marketplace';
import { Ionicons } from '@expo/vector-icons';

interface Props {
  listing: Listing;
  onPress: (listing: Listing) => void;
}

export const ListingCard: React.FC<Props> = ({ listing, onPress }) => {
  const isAuction = listing.sale_type === 'auction';
  const isSold = listing.status === 'sold';

  // Format remaining time for auctions
  const getRemainingTime = () => {
    if (!listing.auction_end_time) return 'Auction active';
    const end = new Date(listing.auction_end_time).getTime();
    const diff = end - Date.now();
    if (diff <= 0) return 'Ended';

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    if (hours > 24) {
      const days = Math.floor(hours / 24);
      return `${days}d ${hours % 24}h left`;
    }
    return `${hours}h ${mins}m left`;
  };

  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.88}
      onPress={() => onPress(listing)}
    >
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: listing.image_url }}
          style={styles.image}
          resizeMode="cover"
        />
        {/* Sale Type Badge */}
        <View
          style={[
            styles.badge,
            isAuction ? styles.auctionBadge : styles.fixedBadge,
            isSold ? styles.soldBadge : null,
          ]}
        >
          <Ionicons
            name={isSold ? 'checkmark-circle' : isAuction ? 'flash' : 'pricetag'}
            size={11}
            color="#FFFFFF"
            style={{ marginRight: 4 }}
          />
          <Text style={styles.badgeText}>
            {isSold ? 'SOLD' : isAuction ? 'AUCTION' : 'BUY NOW'}
          </Text>
        </View>

        {/* Condition Tag */}
        {listing.condition && (
          <View style={styles.conditionTag}>
            <Text style={styles.conditionText}>{listing.condition}</Text>
          </View>
        )}
      </View>

      <View style={styles.content}>
        <View style={styles.headerRow}>
          <Text style={styles.category}>{listing.category || 'General'}</Text>
          {isAuction && !isSold && (
            <View style={styles.timerBadge}>
              <Ionicons name="time-outline" size={12} color="#F59E0B" />
              <Text style={styles.timerText}>{getRemainingTime()}</Text>
            </View>
          )}
        </View>

        <Text style={styles.title} numberOfLines={2}>
          {listing.title}
        </Text>

        <Text style={styles.description} numberOfLines={2}>
          {listing.description}
        </Text>

        <View style={styles.priceRow}>
          <View>
            <Text style={styles.priceLabel}>
              {isAuction ? 'Current Bid' : 'Price'}
            </Text>
            <Text style={styles.price}>
              ${(isAuction ? (listing.current_bid || listing.starting_bid || listing.price) : listing.price).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </Text>
          </View>

          {isAuction && (
            <View style={styles.bidsCount}>
              <Text style={styles.bidsText}>
                {listing.bid_count || 0} {listing.bid_count === 1 ? 'bid' : 'bids'}
              </Text>
            </View>
          )}
        </View>

        {/* Seller Info Footer */}
        <View style={styles.sellerRow}>
          {listing.seller_avatar ? (
            <Image source={{ uri: listing.seller_avatar }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarInitial}>
                {listing.seller_name ? listing.seller_name[0].toUpperCase() : 'U'}
              </Text>
            </View>
          )}
          <Text style={styles.sellerName} numberOfLines={1}>
            {listing.seller_name}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  imageContainer: {
    position: 'relative',
    width: '100%',
    height: 200,
    backgroundColor: '#F1F5F9',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  badge: {
    position: 'absolute',
    top: 12,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  auctionBadge: {
    backgroundColor: '#7C3AED', // Vibrant purple for auctions
  },
  fixedBadge: {
    backgroundColor: '#059669', // Emerald green for direct buy
  },
  soldBadge: {
    backgroundColor: '#64748B',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  conditionTag: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  conditionText: {
    color: '#F8FAFC',
    fontSize: 11,
    fontWeight: '600',
  },
  content: {
    padding: 14,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  category: {
    fontSize: 11,
    fontWeight: '700',
    color: '#6366F1',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  timerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    gap: 4,
  },
  timerText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#B45309',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 4,
    lineHeight: 22,
  },
  description: {
    fontSize: 13,
    color: '#64748B',
    lineHeight: 18,
    marginBottom: 12,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingVertical: 8,
    borderTopWidth: 1,
    borderColor: '#F1F5F9',
  },
  priceLabel: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '500',
    marginBottom: 2,
  },
  price: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
  },
  bidsCount: {
    backgroundColor: '#EDE9FE',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  bidsText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6D28D9',
  },
  sellerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderColor: '#F8FAFC',
    gap: 8,
  },
  avatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
  },
  avatarPlaceholder: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
  },
  sellerName: {
    fontSize: 12,
    fontWeight: '500',
    color: '#475569',
    flex: 1,
  },
});

