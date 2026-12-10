import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Listing } from '../types/marketplace';
import { Ionicons } from '@expo/vector-icons';
import { placeBid, buyNow } from '../services/listingsService';
import { getCurrentSession } from '../lib/supabase';
import { router } from 'expo-router';

interface Props {
  listing: Listing | null;
  visible: boolean;
  onClose: () => void;
  onListingUpdated: () => void;
}

export const ListingDetailModal: React.FC<Props> = ({
  listing,
  visible,
  onClose,
  onListingUpdated,
}) => {
  if (!listing) return null;

  const isAuction = listing.sale_type === 'auction';
  const isSold = listing.status === 'sold';
  const currentPrice = isAuction ? (listing.current_bid || listing.starting_bid || listing.price) : listing.price;

  const [bidAmount, setBidAmount] = useState<string>((currentPrice + 10).toString());
  const [submitting, setSubmitting] = useState(false);

  const handlePlaceBid = async () => {
    const session = await getCurrentSession();
    if (!session) {
      router.push({ pathname: '/auth' as any, params: { reason: 'Create an account to place a bid.' } });
      return;
    }

    const amountNum = parseFloat(bidAmount);
    if (isNaN(amountNum) || amountNum <= currentPrice) {
      Alert.alert('Invalid Bid', `Your bid must be greater than $${currentPrice.toFixed(2)}`);
      return;
    }

    setSubmitting(true);
    const res = await placeBid(listing.id, amountNum);
    setSubmitting(false);

    if (res.success) {
      Alert.alert('Bid Placed! 🎉', `You are now the highest bidder at $${amountNum.toFixed(2)}!`);
      onListingUpdated();
      onClose();
    } else {
      Alert.alert('Bid Failed', res.message || 'Unable to place bid. Please try again.');
    }
  };

  const handleBuyNow = async () => {
    const session = await getCurrentSession();
    if (!session) {
      router.push({ pathname: '/auth' as any, params: { reason: 'Create an account to buy this product.' } });
      return;
    }

    Alert.alert(
      'Confirm Purchase',
      `Are you sure you want to purchase "${listing.title}" for $${listing.price.toFixed(2)}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm & Buy',
          style: 'default',
          onPress: async () => {
            setSubmitting(true);
            const res = await buyNow(listing.id);
            setSubmitting(false);
            if (res.success) {
              Alert.alert('Congratulations! 🎉', 'You have successfully purchased this item!');
              onListingUpdated();
              onClose();
            } else {
              Alert.alert('Error', res.message || 'Unable to complete purchase.');
            }
          },
        },
      ]
    );
  };

  const addBidIncrement = (increment: number) => {
    const curr = parseFloat(bidAmount) || currentPrice;
    setBidAmount((curr + increment).toString());
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.container}
      >
        {/* Header Bar */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Ionicons name="close" size={24} color="#0F172A" />
          </TouchableOpacity>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {listing.title}
          </Text>
          <TouchableOpacity
            style={styles.shareBtn}
            onPress={() => Alert.alert('Share', `Check out ${listing.title} on Shoot & Sell!`)}
          >
            <Ionicons name="share-outline" size={22} color="#0F172A" />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
          {/* Main Image */}
          <View style={styles.imageWrap}>
            <Image source={{ uri: listing.image_url }} style={styles.image} resizeMode="cover" />
            <View
              style={[
                styles.badge,
                isAuction ? styles.auctionBadge : styles.fixedBadge,
                isSold ? styles.soldBadge : null,
              ]}
            >
              <Ionicons
                name={isSold ? 'checkmark-circle' : isAuction ? 'flash' : 'pricetag'}
                size={14}
                color="#FFFFFF"
                style={{ marginRight: 4 }}
              />
              <Text style={styles.badgeText}>
                {isSold ? 'SOLD OUT' : isAuction ? 'LIVE AUCTION' : 'DIRECT BUY'}
              </Text>
            </View>
          </View>

          <View style={styles.body}>
            {/* Meta Row */}
            <View style={styles.tagRow}>
              <View style={styles.categoryPill}>
                <Text style={styles.categoryText}>{listing.category || 'General'}</Text>
              </View>
              {listing.condition && (
                <View style={styles.conditionPill}>
                  <Text style={styles.conditionText}>Condition: {listing.condition}</Text>
                </View>
              )}
            </View>

            {/* Title */}
            <Text style={styles.title}>{listing.title}</Text>

            {/* Price Box */}
            <View style={styles.priceCard}>
              <View>
                <Text style={styles.priceSubtext}>
                  {isAuction ? 'Current High Bid' : 'Buy Now Price'}
                </Text>
                <Text style={styles.priceValue}>
                  ${currentPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </Text>
                {isAuction && listing.highest_bidder && (
                  <Text style={styles.bidderInfo}>
                    Leading bidder: <Text style={{ fontWeight: '700' }}>{listing.highest_bidder}</Text>
                  </Text>
                )}
              </View>

              {isAuction && (
                <View style={styles.auctionMeta}>
                  <View style={styles.bidBadge}>
                    <Ionicons name="people" size={14} color="#7C3AED" />
                    <Text style={styles.bidCountText}>{listing.bid_count} Bids</Text>
                  </View>
                  <View style={styles.timeBadge}>
                    <Ionicons name="time" size={14} color="#D97706" />
                    <Text style={styles.timeText}>Active</Text>
                  </View>
                </View>
              )}
            </View>

            {/* Description */}
            <Text style={styles.sectionHeader}>Description</Text>
            <Text style={styles.description}>{listing.description}</Text>

            {/* Seller Card */}
            <Text style={styles.sectionHeader}>Seller Information</Text>
            <View style={styles.sellerCard}>
              {listing.seller_avatar ? (
                <Image source={{ uri: listing.seller_avatar }} style={styles.sellerAvatar} />
              ) : (
                <View style={styles.avatarPlaceholder}>
                  <Text style={styles.avatarLetter}>
                    {listing.seller_name ? listing.seller_name[0].toUpperCase() : 'U'}
                  </Text>
                </View>
              )}
              <View style={{ flex: 1 }}>
                <Text style={styles.sellerName}>{listing.seller_name}</Text>
                <View style={styles.ratingRow}>
                  <Ionicons name="star" size={14} color="#F59E0B" />
                  <Text style={styles.ratingText}>4.9 (Verified Seller)</Text>
                </View>
              </View>
              <TouchableOpacity
                style={styles.contactBtn}
                onPress={() => Alert.alert('Message Seller', `Messaging ${listing.seller_name} is simulated in this preview.`)}
              >
                <Ionicons name="chatbubble-ellipses-outline" size={18} color="#2563EB" />
              </TouchableOpacity>
            </View>

            <View style={{ height: 120 }} />
          </View>
        </ScrollView>

        {/* Bottom Action Footer */}
        {!isSold && (
          <View style={styles.footer}>
            {isAuction ? (
              <View style={styles.bidContainer}>
                {/* Quick Add Pill Buttons */}
                <View style={styles.quickIncrements}>
                  {[5, 10, 25, 50].map((inc) => (
                    <TouchableOpacity
                      key={inc}
                      style={styles.incPill}
                      onPress={() => addBidIncrement(inc)}
                    >
                      <Text style={styles.incPillText}>+${inc}</Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <View style={styles.bidInputRow}>
                  <View style={styles.inputWrap}>
                    <Text style={styles.dollarSign}>$</Text>
                    <TextInput
                      style={styles.bidInput}
                      keyboardType="numeric"
                      value={bidAmount}
                      onChangeText={setBidAmount}
                      placeholder="Enter bid"
                    />
                  </View>
                  <TouchableOpacity
                    style={[styles.actionBtn, styles.auctionBtn]}
                    onPress={handlePlaceBid}
                    disabled={submitting}
                  >
                    {submitting ? (
                      <ActivityIndicator color="#FFFFFF" />
                    ) : (
                      <>
                        <Ionicons name="flash" size={18} color="#FFFFFF" style={{ marginRight: 6 }} />
                        <Text style={styles.actionBtnText}>Place Bid</Text>
                      </>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <TouchableOpacity
                style={[styles.actionBtn, styles.buyNowBtn]}
                onPress={handleBuyNow}
                disabled={submitting}
              >
                {submitting ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <>
                    <Ionicons name="bag-check" size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
                    <Text style={styles.actionBtnText}>Buy Now for ${listing.price.toFixed(2)}</Text>
                  </>
                )}
              </TouchableOpacity>
            )}
          </View>
        )}
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderColor: '#F1F5F9',
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    flex: 1,
    textAlign: 'center',
    paddingHorizontal: 8,
  },
  shareBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    flex: 1,
  },
  imageWrap: {
    width: '100%',
    height: 320,
    position: 'relative',
    backgroundColor: '#0F172A',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  badge: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  auctionBadge: {
    backgroundColor: '#7C3AED',
  },
  fixedBadge: {
    backgroundColor: '#059669',
  },
  soldBadge: {
    backgroundColor: '#64748B',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  body: {
    padding: 16,
  },
  tagRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  categoryPill: {
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  categoryText: {
    color: '#4F46E5',
    fontSize: 12,
    fontWeight: '600',
  },
  conditionPill: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  conditionText: {
    color: '#475569',
    fontSize: 12,
    fontWeight: '600',
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0F172A',
    lineHeight: 28,
    marginBottom: 16,
  },
  priceCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 20,
  },
  priceSubtext: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '600',
    marginBottom: 2,
    textTransform: 'uppercase',
  },
  priceValue: {
    fontSize: 28,
    fontWeight: '900',
    color: '#0F172A',
  },
  bidderInfo: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 4,
  },
  auctionMeta: {
    alignItems: 'flex-end',
    gap: 6,
  },
  bidBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EDE9FE',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    gap: 4,
  },
  bidCountText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#6D28D9',
  },
  timeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    gap: 4,
  },
  timeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#B45309',
  },
  sectionHeader: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 8,
    marginTop: 10,
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
    color: '#334155',
    marginBottom: 20,
  },
  sellerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 12,
  },
  sellerAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  avatarPlaceholder: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLetter: {
    fontSize: 18,
    fontWeight: '700',
    color: '#475569',
  },
  sellerName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 3,
    gap: 4,
  },
  ratingText: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  },
  contactBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 32 : 16,
    borderTopWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 8,
  },
  bidContainer: {
    gap: 10,
  },
  quickIncrements: {
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'space-between',
  },
  incPill: {
    flex: 1,
    paddingVertical: 6,
    backgroundColor: '#F1F5F9',
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  incPillText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#475569',
  },
  bidInputRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  inputWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    paddingHorizontal: 12,
    height: 52,
  },
  dollarSign: {
    fontSize: 18,
    fontWeight: '700',
    color: '#64748B',
    marginRight: 4,
  },
  bidInput: {
    flex: 1,
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
  },
  actionBtn: {
    height: 52,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  auctionBtn: {
    backgroundColor: '#7C3AED',
    minWidth: 140,
  },
  buyNowBtn: {
    backgroundColor: '#059669',
    width: '100%',
  },
  actionBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});

