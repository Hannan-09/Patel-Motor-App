import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  ScrollView,
  Image,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { supabase } from '../utils/supabase';
import { pickImageFromGallery, takePhotoWithCamera } from '../utils/imageHelper';

export default function AddEditProductModal({
  visible,
  onClose,
  onSuccess,
  categoryId,
  categoryName,
  editingProduct = null,
}) {
  const [name, setName] = useState('');
  const [packingWeight, setPackingWeight] = useState('');
  const [rawWeight, setRawWeight] = useState('');
  const [gauge, setGauge] = useState('');
  const [imageBase64, setImageBase64] = useState(null);
  const [loading, setLoading] = useState(false);
  const [imageLoading, setImageLoading] = useState(false);

  useEffect(() => {
    if (editingProduct) {
      setName(editingProduct.name || '');
      setPackingWeight(editingProduct.packing_weight || '');
      setRawWeight(editingProduct.raw_weight || '');
      setGauge(editingProduct.gauge || '');
      setImageBase64(editingProduct.image_base64 || null);
    } else {
      setName('');
      setPackingWeight('');
      setRawWeight('');
      setGauge('');
      setImageBase64(null);
    }
  }, [editingProduct, visible]);

  const handlePickGallery = async () => {
    setImageLoading(true);
    const base64 = await pickImageFromGallery();
    if (base64) {
      setImageBase64(base64);
    }
    setImageLoading(false);
  };

  const handleCaptureCamera = async () => {
    setImageLoading(true);
    const base64 = await takePhotoWithCamera();
    if (base64) {
      setImageBase64(base64);
    }
    setImageLoading(false);
  };

  const handleRemovePhoto = () => {
    setImageBase64(null);
  };

  const handleSave = async () => {
    const trimmedName = name.trim();
    const trimmedPack = packingWeight.trim();
    const trimmedRaw = rawWeight.trim();
    const trimmedGauge = gauge.trim();

    if (!trimmedName) {
      Alert.alert('Required', 'Please enter a product name.');
      return;
    }

    try {
      setLoading(true);

      const productPayload = {
        category_id: categoryId,
        name: trimmedName,
        packing_weight: trimmedPack,
        raw_weight: trimmedRaw,
        gauge: trimmedGauge,
        image_base64: imageBase64,
      };

      if (editingProduct) {
        const { error } = await supabase
          .from('products')
          .update(productPayload)
          .eq('id', editingProduct.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('products')
          .insert([productPayload]);

        if (error) throw error;
      }

      onSuccess?.();
      onClose();
    } catch (err) {
      console.error('Error saving product:', err);
      Alert.alert('Save Error', err.message || 'Could not save product.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.overlay}
      >
        <View style={styles.sheetContainer}>
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.headerTitle}>
                {editingProduct ? 'Edit Product Details' : 'Add New Product'}
              </Text>
              <Text style={styles.headerSubtitle}>
                Category: <Text style={{ fontWeight: '800', color: colors.primary }}>{categoryName}</Text>
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} disabled={loading} style={styles.closeBtn}>
              <Ionicons name="close" size={22} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.formScroll} showsVerticalScrollIndicator={false}>
            {/* 1. Product Name */}
            <View style={styles.labelRow}>
              <View style={styles.stepBadge}><Text style={styles.stepBadgeText}>1</Text></View>
              <Text style={styles.label}>PRODUCT / PART NAME *</Text>
            </View>
            <TextInput
              style={styles.input}
              placeholder="e.g. Front Door Shell / Bonnet Panel / Motor"
              placeholderTextColor={colors.textMuted}
              value={name}
              onChangeText={setName}
              editable={!loading}
            />

            {/* 2. Photo Section */}
            <View style={styles.labelRow}>
              <View style={styles.stepBadge}><Text style={styles.stepBadgeText}>2</Text></View>
              <Text style={styles.label}>PRODUCT PHOTO (Base64 Database Storage)</Text>
            </View>
            <View style={styles.photoContainer}>
              {imageBase64 ? (
                <View style={styles.previewContainer}>
                  <Image source={{ uri: imageBase64 }} style={styles.previewImage} resizeMode="cover" />
                  <TouchableOpacity
                    style={styles.removePhotoBtn}
                    onPress={handleRemovePhoto}
                    disabled={loading || imageLoading}
                  >
                    <Ionicons name="trash" size={15} color="#FFFFFF" />
                    <Text style={styles.removePhotoText}>Remove</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={styles.emptyPhotoBox}>
                  {imageLoading ? (
                    <ActivityIndicator size="small" color={colors.primary} />
                  ) : (
                    <>
                      <Ionicons name="camera-outline" size={32} color={colors.primary} />
                      <Text style={styles.emptyPhotoText}>Capture or select product image</Text>
                    </>
                  )}
                </View>
              )}

              <View style={styles.photoActionsRow}>
                <TouchableOpacity
                  style={[styles.photoActionBtn, styles.galleryBtn]}
                  onPress={handlePickGallery}
                  disabled={loading || imageLoading}
                  activeOpacity={0.8}
                >
                  <Ionicons name="images" size={18} color={colors.primary} />
                  <Text style={styles.photoActionText}>Choose Gallery</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.photoActionBtn, styles.cameraBtn]}
                  onPress={handleCaptureCamera}
                  disabled={loading || imageLoading}
                  activeOpacity={0.8}
                >
                  <Ionicons name="camera" size={18} color="#FFFFFF" />
                  <Text style={[styles.photoActionText, { color: '#FFFFFF' }]}>Take Camera</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* 3. Packing Weight */}
            <View style={styles.labelRow}>
              <View style={styles.stepBadge}><Text style={styles.stepBadgeText}>3</Text></View>
              <Text style={styles.label}>PACKING WEIGHT</Text>
            </View>
            <TextInput
              style={styles.input}
              placeholder="e.g. 24.5 kg / 50 pcs box"
              placeholderTextColor={colors.textMuted}
              value={packingWeight}
              onChangeText={setPackingWeight}
              editable={!loading}
            />

            {/* 4. Raw Weight */}
            <View style={styles.labelRow}>
              <View style={styles.stepBadge}><Text style={styles.stepBadgeText}>4</Text></View>
              <Text style={styles.label}>RAW WEIGHT</Text>
            </View>
            <TextInput
              style={styles.input}
              placeholder="e.g. 22.8 kg"
              placeholderTextColor={colors.textMuted}
              value={rawWeight}
              onChangeText={setRawWeight}
              editable={!loading}
            />

            {/* 5. Product Gauge */}
            <View style={styles.labelRow}>
              <View style={styles.stepBadge}><Text style={styles.stepBadgeText}>5</Text></View>
              <Text style={styles.label}>PRODUCT GAUGE (Thickness / SWG)</Text>
            </View>
            <TextInput
              style={styles.input}
              placeholder="e.g. 20 SWG / 1.2 mm / 18 Gauge"
              placeholderTextColor={colors.textMuted}
              value={gauge}
              onChangeText={setGauge}
              editable={!loading}
            />

            <View style={{ height: 24 }} />
          </ScrollView>

          {/* Bottom Actions */}
          <View style={styles.footer}>
            <TouchableOpacity
              style={[styles.actionBtn, styles.cancelBtn]}
              onPress={onClose}
              disabled={loading}
            >
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionBtn, styles.saveBtn, loading && styles.btnDisabled]}
              onPress={handleSave}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <>
                  <Ionicons name="checkmark-done" size={19} color="#FFFFFF" style={{ marginRight: 6 }} />
                  <Text style={styles.saveBtnText}>
                    {editingProduct ? 'Update Product' : 'Save Product'}
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(5, 19, 54, 0.65)',
    justifyContent: 'flex-end',
  },
  sheetContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: '92%',
    paddingBottom: Platform.OS === 'ios' ? 24 : 16,
    shadowColor: '#051336',
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 22,
    paddingTop: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.chromeBorder,
  },
  headerTitle: {
    fontSize: 19,
    fontWeight: '900',
    color: colors.textPrimary,
    letterSpacing: 0.2,
  },
  headerSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 3,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  formScroll: {
    paddingHorizontal: 22,
    paddingTop: 16,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 14,
    marginBottom: 8,
  },
  stepBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  stepBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  label: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: 0.6,
  },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: colors.chromeBorder,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  photoContainer: {
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: colors.chromeBorder,
    padding: 14,
  },
  previewContainer: {
    position: 'relative',
    height: 180,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 12,
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  removePhotoBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(239, 68, 68, 0.95)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  removePhotoText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
    marginLeft: 5,
  },
  emptyPhotoBox: {
    height: 110,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySurface,
    borderRadius: 12,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#C7D9FD',
    marginBottom: 12,
  },
  emptyPhotoText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary,
    marginTop: 6,
  },
  photoActionsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  photoActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
  },
  galleryBtn: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  cameraBtn: {
    backgroundColor: colors.primary,
  },
  photoActionText: {
    fontWeight: '800',
    fontSize: 13,
    marginLeft: 7,
    color: colors.primary,
  },
  footer: {
    flexDirection: 'row',
    paddingHorizontal: 22,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: colors.chromeBorder,
    gap: 12,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtn: {
    backgroundColor: '#F1F5F9',
  },
  cancelBtnText: {
    color: colors.textSecondary,
    fontWeight: '800',
    fontSize: 14,
  },
  saveBtn: {
    backgroundColor: colors.primary,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 5,
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 14,
  },
  btnDisabled: {
    opacity: 0.7,
  },
});
