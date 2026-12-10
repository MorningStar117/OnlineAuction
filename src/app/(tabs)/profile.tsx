import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  SafeAreaView,
  Platform,
  StatusBar as RNStatusBar,
  Modal,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import {
  getUserProfile,
  updateUserProfile,
  fetchAllListings,
  updateListing,
  deleteListing,
  getUserBids,
  CURRENT_USER,
} from '../../../services/listingsService';
import { getCurrentSession, signOut } from '../../../lib/supabase';
import { UserProfile, Listing, Bid } from '../../../types/marketplace';

export default function ProfileScreen() {
  const [profile, setProfile] = useState<UserProfile>(CURRENT_USER);
  const [userListings, setUserListings] = useState<Listing[]>([]);
  const [userBids, setUserBids] = useState<Bid[]>([]);
  const [activeTab, setActiveTab] = useState<'listings' | 'bids'>('listings');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [editingListing, setEditingListing] = useState<Listing | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editPrice, setEditPrice] = useState('');

  const loadData = useCallback(async () => {
    try {
      const session = await getCurrentSession();
      setIsAuthenticated(!!session);

      const localProfile = await getUserProfile();
      const p = session ? {
        ...localProfile,
        id: session.user.id,
        name: String(session.user.user_metadata?.name || session.user.email?.split('@')[0] || localProfile.name),
        email: session.user.email || localProfile.email,
      } : localProfile;
      setProfile(p);

      const allListings = await fetchAllListings();
      const mine = session
        ? allListings.filter((item) => item.seller_id === session.user.id)
        : [];
      setUserListings(mine);

      const bids = await getUserBids(p.id);
      setUserBids(bids);
    } catch (err) {
      console.warn('Error loading profile data:', err);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openEditListing = (listing: Listing) => {
    setEditingListing(listing);
    setEditTitle(listing.title);
    setEditDescription(listing.description);
    setEditPrice(String(listing.price));
  };

  const handleSaveListingEdit = async () => {
    if (!editingListing) return;
    const price = parseFloat(editPrice);
    if (!editTitle.trim() || !editDescription.trim() || !Number.isFinite(price) || price <= 0) {
      Alert.alert('Invalid Details', 'Enter a title, description, and price greater than $0.');
      return;
    }

    const result = await updateListing(editingListing.id, {
      title: editTitle.trim(),
      description: editDescription.trim(),
      price,
    });

    if (result.success && result.listing) {
      setUserListings((current) =>
        current.map((item) => item.id === result.listing!.id ? result.listing! : item)
      );
      setEditingListing(null);
      Alert.alert('Listing Updated', 'Your changes have been saved.');
    } else {
      Alert.alert('Update Failed', result.message || 'Could not update this listing.');
    }
  };

  const handleToggleStatus = (listing: Listing) => {
    const nextStatus: Listing['status'] = listing.status === 'sold' ? 'active' : 'sold';
    Alert.alert(
      nextStatus === 'sold' ? 'Mark as sold?' : 'Mark as available?',
      nextStatus === 'sold'
        ? 'This product will be shown as sold.'
        : 'This product will become available again.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: nextStatus === 'sold' ? 'Mark Sold' : 'Mark Available',
          onPress: async () => {
            const result = await updateListing(listing.id, { status: nextStatus });
            if (result.success && result.listing) {
              setUserListings((current) =>
                current.map((item) => item.id === result.listing!.id ? result.listing! : item)
              );
            } else {
              Alert.alert('Update Failed', result.message || 'Could not update the status.');
            }
          },
        },
      ]
    );
  };

  const handleDeleteListing = (listing: Listing) => {
    Alert.alert(
      'Delete Listing?',
      `Permanently delete "${listing.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const result = await deleteListing(listing.id);
            if (result.success) {
              setUserListings((current) => current.filter((item) => item.id !== listing.id));
            } else {
              Alert.alert('Delete Failed', result.message || 'Could not delete this listing.');
            }
          },
        },
      ]
    );
  };

  const handleAuthButton = async () => {
    if (isAuthenticated) {
      Alert.alert('Log out?', 'You will need to log in again for purchases and uploads.', [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Log out',
          style: 'destructive',
          onPress: async () => {
            await signOut();
            setIsAuthenticated(false);
          },
        },
      ]);
    } else {
      router.push('/auth' as any);
    }
  };

  if (!isAuthenticated) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar style="dark" />
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Seller Profile</Text>
        </View>
        <View style={styles.guestContainer}>
          <View style={styles.guestIconBubble}>
            <Ionicons name="person-outline" size={38} color="#2563EB" />
          </View>
          <Text style={styles.guestTitle}>Create an account or log in</Text>
          <Text style={styles.guestText}>
            Browse freely, then log in to manage listings, bids, purchases, and your seller profile.
          </Text>
          <TouchableOpacity
            style={styles.guestPrimaryButton}
            onPress={() => router.push('/auth' as any)}
          >
            <Text style={styles.guestPrimaryButtonText}>Sign up / Log in</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Seller Profile</Text>
        <TouchableOpacity style={styles.settingsIconBtn} onPress={handleAuthButton}>
          <Ionicons
            name={isAuthenticated ? 'log-out-outline' : 'person-add-outline'}
            size={22}
            color={isAuthenticated ? '#DC2626' : '#2563EB'}
          />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.profileHeader}>
            <Image source={{ uri: profile.avatar_url }} style={styles.avatar} />
            <View style={styles.profileInfo}>
              <Text style={styles.name}>{profile.name}</Text>
              <Text style={styles.handle}>@{profile.username}</Text>
              <View style={styles.ratingBadge}>
                <Ionicons name="star" size={14} color="#F59E0B" />
                <Text style={styles.ratingText}>{profile.rating} Rating</Text>
                <Text style={styles.dot}>•</Text>
                <Text style={styles.joinedText}>Member since {profile.joined_date}</Text>
              </View>
            </View>
          </View>

          <Text style={styles.bio}>{profile.bio}</Text>

          {/* Quick Stats Grid */}
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>{userListings.length}</Text>
              <Text style={styles.statLabel}>My Listings</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>{profile.total_sales}</Text>
              <Text style={styles.statLabel}>Items Sold</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>{userBids.length}</Text>
              <Text style={styles.statLabel}>Active Bids</Text>
            </View>
          </View>
        </View>

        {/* Segmented Sub Tabs */}
        <View style={styles.segmentedTabs}>
          <TouchableOpacity
            style={[styles.segmentBtn, activeTab === 'listings' && styles.segmentBtnActive]}
            onPress={() => setActiveTab('listings')}
          >
            <Ionicons
              name="pricetags"
              size={16}
              color={activeTab === 'listings' ? '#2563EB' : '#64748B'}
            />
            <Text style={[styles.segmentText, activeTab === 'listings' && styles.segmentTextActive]}>
              My Listings ({userListings.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.segmentBtn, activeTab === 'bids' && styles.segmentBtnActive]}
            onPress={() => setActiveTab('bids')}
          >
            <Ionicons
              name="flash"
              size={16}
              color={activeTab === 'bids' ? '#2563EB' : '#64748B'}
            />
            <Text style={[styles.segmentText, activeTab === 'bids' && styles.segmentTextActive]}>
              My Bids ({userBids.length})
            </Text>
          </TouchableOpacity>
        </View>

        {/* TAB CONTENT: MY LISTINGS */}
        {activeTab === 'listings' && (
          <View style={styles.tabContent}>
            {userListings.length === 0 ? (
              <View style={styles.emptyCard}>
                <Ionicons name="camera-outline" size={36} color="#94A3B8" />
                <Text style={styles.emptyTitle}>You haven't listed any items yet</Text>
                <Text style={styles.emptyText}>
                  Go to the Camera tab to snap photos and sell your first item!
                </Text>
              </View>
            ) : (
              userListings.map((item) => (
                <View key={item.id} style={styles.userItemCard}>
                  <View style={styles.userItemMainRow}>
                    <Image source={{ uri: item.image_url }} style={styles.userItemImg} />
                    <View style={styles.userItemDetails}>
                      <View style={styles.userItemHeader}>
                        <View
                          style={[
                            styles.smallBadge,
                            item.sale_type === 'auction' ? styles.badgeAuction : styles.badgeFixed,
                          ]}
                        >
                          <Text style={styles.smallBadgeText}>
                            {item.sale_type === 'auction' ? 'AUCTION' : 'BUY NOW'}
                          </Text>
                        </View>
                        <Text style={[styles.statusPill, item.status === 'sold' && styles.statusPillSold]}>
                          {item.status === 'sold' ? 'SOLD' : 'AVAILABLE'}
                        </Text>
                      </View>
                      <Text style={styles.userItemTitle} numberOfLines={1}>
                        {item.title}
                      </Text>
                      <Text style={styles.userItemPrice}>
                        ${(item.price || 0).toFixed(2)}
                        {item.sale_type === 'auction' && ` • ${item.bid_count} bids`}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.userItemActions}>
                    <TouchableOpacity style={styles.actionButton} onPress={() => openEditListing(item)}>
                      <Ionicons name="create-outline" size={15} color="#2563EB" />
                      <Text style={styles.actionButtonText}>Edit / Price</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.actionButton} onPress={() => handleToggleStatus(item)}>
                      <Ionicons
                        name={item.status === 'sold' ? 'refresh-outline' : 'checkmark-circle-outline'}
                        size={15}
                        color={item.status === 'sold' ? '#059669' : '#D97706'}
                      />
                      <Text style={styles.actionButtonText}>
                        {item.status === 'sold' ? 'Available' : 'Mark Sold'}
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.actionButton, styles.deleteButton]} onPress={() => handleDeleteListing(item)}>
                      <Ionicons name="trash-outline" size={15} color="#DC2626" />
                      <Text style={[styles.actionButtonText, styles.deleteButtonText]}>Delete</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            )}
          </View>
        )}

        {/* TAB CONTENT: MY BIDS */}
        {activeTab === 'bids' && (
          <View style={styles.tabContent}>
            {userBids.length === 0 ? (
              <View style={styles.emptyCard}>
                <Ionicons name="flash-outline" size={36} color="#94A3B8" />
                <Text style={styles.emptyTitle}>No active bids</Text>
                <Text style={styles.emptyText}>
                  Browse live auctions in The Market Place and place your bid!
                </Text>
              </View>
            ) : (
              userBids.map((bid) => (
                <View key={bid.id} style={styles.bidCard}>
                  <View style={styles.bidIconBubble}>
                    <Ionicons name="flash" size={18} color="#7C3AED" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.bidAmount}>Your Bid: ${bid.amount.toFixed(2)}</Text>
                    <Text style={styles.bidTime}>
                      {new Date(bid.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} •{' '}
                      {new Date(bid.created_at).toLocaleDateString()}
                    </Text>
                  </View>
                  <View style={styles.winningBadge}>
                    <Text style={styles.winningBadgeText}>Submitted</Text>
                  </View>
                </View>
              ))
            )}
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>

      <Modal
        visible={editingListing !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setEditingListing(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.editModal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Listing</Text>
              <TouchableOpacity onPress={() => setEditingListing(null)}>
                <Ionicons name="close" size={22} color="#64748B" />
              </TouchableOpacity>
            </View>

            <Text style={styles.configLabel}>Title</Text>
            <TextInput style={styles.configInput} value={editTitle} onChangeText={setEditTitle} />

            <Text style={styles.configLabel}>Description</Text>
            <TextInput
              style={[styles.configInput, styles.editDescriptionInput]}
              value={editDescription}
              onChangeText={setEditDescription}
              multiline
              textAlignVertical="top"
            />

            <Text style={styles.configLabel}>Price (use this field to reduce the price)</Text>
            <TextInput
              style={styles.configInput}
              value={editPrice}
              onChangeText={setEditPrice}
              keyboardType="decimal-pad"
            />

            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.modalCancelButton} onPress={() => setEditingListing(null)}>
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalSaveButton} onPress={handleSaveListingEdit}>
                <Text style={styles.modalSaveText}>Save Changes</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingTop: Platform.OS === 'android' ? (RNStatusBar.currentHeight || 0) : 0,
  },
  guestContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    paddingBottom: 80,
  },
  guestIconBubble: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  guestTitle: {
    fontSize: 21,
    fontWeight: '800',
    color: '#0F172A',
    textAlign: 'center',
  },
  guestText: {
    fontSize: 14,
    lineHeight: 21,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 22,
  },
  guestPrimaryButton: {
    backgroundColor: '#2563EB',
    borderRadius: 12,
    paddingHorizontal: 24,
    paddingVertical: 13,
  },
  guestPrimaryButtonText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 14,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: '#F1F5F9',
    backgroundColor: '#FFFFFF',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
  },
  settingsIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scrollContent: {
    padding: 16,
  },
  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 16,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 12,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: '#2563EB',
  },
  profileInfo: {
    flex: 1,
  },
  name: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
  },
  handle: {
    fontSize: 13,
    color: '#64748B',
    marginBottom: 4,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F172A',
  },
  dot: {
    color: '#CBD5E1',
  },
  joinedText: {
    fontSize: 11,
    color: '#94A3B8',
  },
  bio: {
    fontSize: 13,
    color: '#475569',
    lineHeight: 18,
    marginBottom: 16,
  },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
  },
  statLabel: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '500',
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 24,
    backgroundColor: '#E2E8F0',
  },
  statusRibbon: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 14,
    gap: 10,
    marginBottom: 16,
    borderWidth: 1,
  },
  statusRibbonConnected: {
    backgroundColor: '#ECFDF5',
    borderColor: '#A7F3D0',
  },
  statusRibbonLocal: {
    backgroundColor: '#FFFBEB',
    borderColor: '#FDE68A',
  },
  statusRibbonTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  statusRibbonSub: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 1,
  },
  textGreen: {
    color: '#047857',
  },
  textYellow: {
    color: '#B45309',
  },
  segmentedTabs: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 4,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 10,
    gap: 6,
  },
  segmentBtnActive: {
    backgroundColor: '#EFF6FF',
  },
  segmentText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  segmentTextActive: {
    color: '#2563EB',
    fontWeight: '700',
  },
  tabContent: {
    gap: 10,
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    marginTop: 10,
  },
  emptyText: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 4,
  },
  userItemCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 10,
  },
  userItemMainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  userItemActions: {
    flexDirection: 'row',
    gap: 6,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingVertical: 7,
    backgroundColor: '#F8FAFC',
  },
  actionButtonText: {
    color: '#334155',
    fontSize: 11,
    fontWeight: '700',
  },
  deleteButton: {
    borderColor: '#FECACA',
    backgroundColor: '#FEF2F2',
  },
  deleteButtonText: {
    color: '#DC2626',
  },
  userItemImg: {
    width: 60,
    height: 60,
    borderRadius: 10,
  },
  userItemDetails: {
    flex: 1,
  },
  userItemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  smallBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  badgeAuction: {
    backgroundColor: '#EDE9FE',
  },
  badgeFixed: {
    backgroundColor: '#D1FAE5',
  },
  smallBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#6D28D9',
  },
  statusPill: {
    fontSize: 10,
    fontWeight: '700',
    color: '#059669',
  },
  userItemTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  userItemPrice: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2563EB',
    marginTop: 2,
  },
  statusPillSold: {
    color: '#DC2626',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
  },
  editModal: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 30,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
  },
  editDescriptionInput: {
    minHeight: 90,
    marginBottom: 12,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 18,
  },
  modalCancelButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  modalCancelText: {
    color: '#475569',
    fontWeight: '700',
  },
  modalSaveButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: '#2563EB',
  },
  modalSaveText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  bidCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 12,
  },
  bidIconBubble: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#EDE9FE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bidAmount: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },
  bidTime: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  winningBadge: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  winningBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#2563EB',
  },
  supabaseCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  supabaseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  supabaseLogoBox: {
    width: 42,
    height: 42,
    borderRadius: 10,
    backgroundColor: '#ECFDF5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  supabaseTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  supabaseSub: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  configField: {
    marginBottom: 14,
  },
  configLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 6,
  },
  configInput: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: '#0F172A',
  },
  configInputKey: {
    fontSize: 12,
  },
  saveConfigBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#059669',
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 6,
  },
  saveConfigBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  schemaHintBox: {
    flexDirection: 'row',
    backgroundColor: '#EFF6FF',
    borderRadius: 12,
    padding: 12,
    gap: 10,
    marginTop: 16,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  schemaHintTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1E40AF',
    marginBottom: 2,
  },
  schemaHintText: {
    fontSize: 12,
    color: '#3B82F6',
    lineHeight: 16,
  },
});

