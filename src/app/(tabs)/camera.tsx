import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  StatusBar as RNStatusBar,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { createListing, CURRENT_USER } from '../../../services/listingsService';
import { ItemCategory, ItemCondition, SaleType } from '../../../types/marketplace';
import { getCurrentSession } from '../../../lib/supabase';

const CATEGORIES: ItemCategory[] = [
  'Electronics',
  'Fashion & Apparel',
  'Collectibles & Art',
  'Home & Garden',
  'Motors & Vehicles',
  'Sports & Outdoors',
  'Books & Media',
  'Other',
];

const CONDITIONS: ItemCondition[] = ['New', 'Like New', 'Good', 'Fair'];

const DURATIONS = [
  { label: '24 Hours', hours: 24 },
  { label: '3 Days', hours: 72 },
  { label: '5 Days', hours: 120 },
  { label: '7 Days', hours: 168 },
];

export default function CameraSellScreen() {
  const router = useRouter();

  // Form State
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [saleType, setSaleType] = useState<SaleType>('fixed');
  const [auctionDurationHours, setAuctionDurationHours] = useState<number>(72);
  const [category, setCategory] = useState<ItemCategory>('Electronics');
  const [condition, setCondition] = useState<ItemCondition>('Good');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    getCurrentSession().then((session) => {
      if (!session) {
        router.replace({ pathname: '/auth' as any, params: { reason: 'Create an account to upload and sell a product.' } });
      }
    });
  }, [router]);

  // Take photo with device camera
  const handleTakePhoto = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Camera Permission Required',
          'Shoot & Sell needs access to your camera to take pictures of products you want to sell.'
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.85,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setImageUri(result.assets[0].uri);
      }
    } catch (err) {
      console.warn('Error launching camera:', err);
      Alert.alert('Camera Error', 'Could not access the camera on this device.');
    }
  };

  // Upload / pick photo from gallery
  const handlePickFromGallery = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Photo Library Permission Required',
          'Shoot & Sell needs access to your gallery so you can choose photos of your items.'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.85,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setImageUri(result.assets[0].uri);
      }
    } catch (err) {
      console.warn('Error picking image:', err);
      Alert.alert('Gallery Error', 'Could not open photo library.');
    }
  };

  // Submit Listing
  const handlePostListing = async () => {
    const session = await getCurrentSession();
    if (!session) {
      router.push({ pathname: '/auth' as any, params: { reason: 'Create an account to upload and sell a product.' } });
      return;
    }

    // Validations
    if (!imageUri) {
      Alert.alert('Photo Needed', 'Please take a picture or upload an image of the product you want to sell.');
      return;
    }

    if (!title.trim()) {
      Alert.alert('Title Required', 'Please enter a title for your product.');
      return;
    }

    const priceNum = parseFloat(price);
    if (isNaN(priceNum) || priceNum <= 0) {
      Alert.alert('Invalid Price', 'Please enter a valid price greater than $0.');
      return;
    }

    if (!description.trim()) {
      Alert.alert('Description Required', 'Please add a short description describing what you are selling.');
      return;
    }

    setIsSubmitting(true);

    try {
      const auctionEndTime =
        saleType === 'auction'
          ? new Date(Date.now() + auctionDurationHours * 3600 * 1000).toISOString()
          : undefined;

      await createListing({
        title: title.trim(),
        description: description.trim(),
        price: priceNum,
        sale_type: saleType,
        starting_bid: saleType === 'auction' ? priceNum : undefined,
        current_bid: saleType === 'auction' ? priceNum : undefined,
        auction_end_time: auctionEndTime,
        image_url: imageUri,
        seller_id: CURRENT_USER.id,
        seller_name: CURRENT_USER.name,
        seller_avatar: CURRENT_USER.avatar_url,
        category,
        condition,
      });

      setIsSubmitting(false);

      Alert.alert(
        'Listing Live! 🚀',
        `Your product "${title.trim()}" is now published on The Market Place for ${
          saleType === 'auction' ? 'auction' : 'direct sale'
        }!`,
        [
          {
            text: 'View on Marketplace',
            onPress: () => {
              // Reset form
              setImageUri(null);
              setTitle('');
              setDescription('');
              setPrice('');
              router.push('/(tabs)');
            },
          },
        ]
      );
    } catch (error) {
      setIsSubmitting(false);
      console.error('Error creating listing:', error);
      Alert.alert('Error', 'Failed to publish listing. Please try again.');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Shoot & Sell Product</Text>
        <Text style={styles.headerSub}>Snap a photo, set price, start selling</Text>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          style={styles.container}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* CAMERA & IMAGE CAPTURE AREA */}
          <View style={styles.imageSection}>
            {imageUri ? (
              <View style={styles.previewContainer}>
                <Image source={{ uri: imageUri }} style={styles.previewImage} resizeMode="cover" />
                <View style={styles.imageActionsOverlay}>
                  <TouchableOpacity style={styles.retakeBtn} onPress={handleTakePhoto}>
                    <Ionicons name="camera" size={16} color="#FFFFFF" style={{ marginRight: 6 }} />
                    <Text style={styles.retakeBtnText}>Retake</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.galleryBtn} onPress={handlePickFromGallery}>
                    <Ionicons name="images" size={16} color="#FFFFFF" style={{ marginRight: 6 }} />
                    <Text style={styles.retakeBtnText}>Change</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.removeBtn}
                    onPress={() => setImageUri(null)}
                  >
                    <Ionicons name="trash" size={16} color="#EF4444" />
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <View style={styles.photoPickerBox}>
                <View style={styles.photoIconCircle}>
                  <Ionicons name="camera" size={40} color="#2563EB" />
                </View>
                <Text style={styles.photoBoxTitle}>Take or Upload Photo</Text>
                <Text style={styles.photoBoxSubtitle}>
                  Showcase your item clearly with natural lighting
                </Text>

                <View style={styles.photoButtonRow}>
                  <TouchableOpacity
                    style={[styles.photoButton, styles.cameraButton]}
                    onPress={handleTakePhoto}
                  >
                    <Ionicons name="camera" size={18} color="#FFFFFF" style={{ marginRight: 6 }} />
                    <Text style={styles.photoButtonText}>Take Picture</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.photoButton, styles.galleryButton]}
                    onPress={handlePickFromGallery}
                  >
                    <Ionicons name="images-outline" size={18} color="#2563EB" style={{ marginRight: 6 }} />
                    <Text style={[styles.photoButtonText, { color: '#2563EB' }]}>
                      From Gallery
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>

          {/* SALE TYPE SELECTOR (DIRECT SELL VS AUCTION) */}
          <Text style={styles.sectionLabel}>Sale Format</Text>
          <View style={styles.saleTypeSelector}>
            <TouchableOpacity
              style={[
                styles.saleTypeOption,
                saleType === 'fixed' && styles.saleTypeOptionActiveFixed,
              ]}
              onPress={() => setSaleType('fixed')}
            >
              <Ionicons
                name="pricetag"
                size={20}
                color={saleType === 'fixed' ? '#FFFFFF' : '#64748B'}
              />
              <View style={styles.saleTypeTextGroup}>
                <Text
                  style={[
                    styles.saleTypeTitle,
                    saleType === 'fixed' && styles.saleTypeTextActive,
                  ]}
                >
                  Direct Sale
                </Text>
                <Text
                  style={[
                    styles.saleTypeDesc,
                    saleType === 'fixed' && styles.saleTypeDescActive,
                  ]}
                >
                  Fixed price "Buy Now"
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.saleTypeOption,
                saleType === 'auction' && styles.saleTypeOptionActiveAuction,
              ]}
              onPress={() => setSaleType('auction')}
            >
              <Ionicons
                name="flash"
                size={20}
                color={saleType === 'auction' ? '#FFFFFF' : '#64748B'}
              />
              <View style={styles.saleTypeTextGroup}>
                <Text
                  style={[
                    styles.saleTypeTitle,
                    saleType === 'auction' && styles.saleTypeTextActive,
                  ]}
                >
                  Timed Auction
                </Text>
                <Text
                  style={[
                    styles.saleTypeDesc,
                    saleType === 'auction' && styles.saleTypeDescActive,
                  ]}
                >
                  Bidders compete with offers
                </Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* PRICE INPUT */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>
              {saleType === 'auction' ? 'Starting Bid Price ($)' : 'Selling Price ($)'} *
            </Text>
            <View style={styles.priceInputWrapper}>
              <Text style={styles.currencySymbol}>$</Text>
              <TextInput
                style={styles.priceInput}
                placeholder="0.00"
                placeholderTextColor="#94A3B8"
                keyboardType="numeric"
                value={price}
                onChangeText={setPrice}
              />
            </View>
          </View>

          {/* AUCTION DURATION SELECTOR (IF AUCTION) */}
          {saleType === 'auction' && (
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Auction Duration</Text>
              <View style={styles.durationRow}>
                {DURATIONS.map((dur) => (
                  <TouchableOpacity
                    key={dur.hours}
                    style={[
                      styles.durationPill,
                      auctionDurationHours === dur.hours && styles.durationPillActive,
                    ]}
                    onPress={() => setAuctionDurationHours(dur.hours)}
                  >
                    <Text
                      style={[
                        styles.durationPillText,
                        auctionDurationHours === dur.hours && styles.durationPillTextActive,
                      ]}
                    >
                      {dur.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {/* PRODUCT TITLE */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Product Title *</Text>
            <TextInput
              style={styles.textInput}
              placeholder="e.g. Sony A7 III Mirrorless Camera with 28-70mm Lens"
              placeholderTextColor="#94A3B8"
              value={title}
              onChangeText={setTitle}
              maxLength={80}
            />
          </View>

          {/* SHORT DESCRIPTION */}
          <View style={styles.fieldGroup}>
            <View style={styles.labelWithCount}>
              <Text style={styles.fieldLabel}>Short Description *</Text>
              <Text style={styles.charCount}>{description.length}/500</Text>
            </View>
            <TextInput
              style={[styles.textInput, styles.textArea]}
              placeholder="Describe condition, features, why you are selling, included accessories, or any defects..."
              placeholderTextColor="#94A3B8"
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              value={description}
              onChangeText={setDescription}
              maxLength={500}
            />
          </View>

          {/* CATEGORY SELECTOR */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Category</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsScroll}>
              <View style={styles.chipsRow}>
                {CATEGORIES.map((cat) => (
                  <TouchableOpacity
                    key={cat}
                    style={[styles.chip, category === cat && styles.chipActive]}
                    onPress={() => setCategory(cat)}
                  >
                    <Text style={[styles.chipText, category === cat && styles.chipTextActive]}>
                      {cat}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>

          {/* CONDITION SELECTOR */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Item Condition</Text>
            <View style={styles.conditionRow}>
              {CONDITIONS.map((cond) => (
                <TouchableOpacity
                  key={cond}
                  style={[styles.conditionBtn, condition === cond && styles.conditionBtnActive]}
                  onPress={() => setCondition(cond)}
                >
                  <Text
                    style={[
                      styles.conditionBtnText,
                      condition === cond && styles.conditionBtnTextActive,
                    ]}
                  >
                    {cond}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* PUBLISH SUBMIT BUTTON */}
          <TouchableOpacity
            style={[styles.submitButton, isSubmitting && styles.submitButtonDisabled]}
            onPress={handlePostListing}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <Ionicons name="rocket-outline" size={22} color="#FFFFFF" style={{ marginRight: 8 }} />
                <Text style={styles.submitButtonText}>
                  {saleType === 'auction' ? 'Post Auction Listing' : 'Post for Direct Sale'}
                </Text>
              </>
            )}
          </TouchableOpacity>

          <View style={{ height: 60 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingTop: Platform.OS === 'android' ? (RNStatusBar.currentHeight || 0) : 0,
  },
  header: {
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
  headerSub: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scrollContent: {
    padding: 16,
  },
  imageSection: {
    marginBottom: 20,
  },
  photoPickerBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#CBD5E1',
    borderStyle: 'dashed',
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 16,
  },
  photoIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  photoBoxTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 4,
  },
  photoBoxSubtitle: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    marginBottom: 20,
  },
  photoButtonRow: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  photoButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 14,
  },
  cameraButton: {
    backgroundColor: '#2563EB',
  },
  galleryButton: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  photoButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  previewContainer: {
    width: '100%',
    height: 260,
    borderRadius: 20,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#0F172A',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  imageActionsOverlay: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    right: 12,
    flexDirection: 'row',
    gap: 8,
  },
  retakeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  galleryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(37, 99, 235, 0.85)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  removeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 'auto',
  },
  retakeBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 8,
  },
  saleTypeSelector: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  saleTypeOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    gap: 10,
  },
  saleTypeOptionActiveFixed: {
    backgroundColor: '#059669',
    borderColor: '#059669',
  },
  saleTypeOptionActiveAuction: {
    backgroundColor: '#7C3AED',
    borderColor: '#7C3AED',
  },
  saleTypeTextGroup: {
    flex: 1,
  },
  saleTypeTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  saleTypeDesc: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  saleTypeTextActive: {
    color: '#FFFFFF',
  },
  saleTypeDescActive: {
    color: '#F1F5F9',
  },
  fieldGroup: {
    marginBottom: 18,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 6,
  },
  labelWithCount: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  charCount: {
    fontSize: 12,
    color: '#94A3B8',
  },
  priceInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    paddingHorizontal: 16,
    height: 52,
  },
  currencySymbol: {
    fontSize: 22,
    fontWeight: '700',
    color: '#64748B',
    marginRight: 8,
  },
  priceInput: {
    flex: 1,
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
  },
  durationRow: {
    flexDirection: 'row',
    gap: 8,
  },
  durationPill: {
    flex: 1,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  durationPillActive: {
    backgroundColor: '#7C3AED',
    borderColor: '#7C3AED',
  },
  durationPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
  durationPillTextActive: {
    color: '#FFFFFF',
  },
  textInput: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: '#0F172A',
  },
  textArea: {
    height: 100,
    paddingTop: 12,
  },
  chipsScroll: {
    marginHorizontal: -4,
  },
  chipsRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 4,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  chipActive: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB',
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569',
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
  conditionRow: {
    flexDirection: 'row',
    gap: 8,
  },
  conditionBtn: {
    flex: 1,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  conditionBtnActive: {
    backgroundColor: '#0F172A',
    borderColor: '#0F172A',
  },
  conditionBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569',
  },
  conditionBtnTextActive: {
    color: '#FFFFFF',
  },
  submitButton: {
    flexDirection: 'row',
    backgroundColor: '#2563EB',
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  submitButtonDisabled: {
    opacity: 0.7,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
});

