import React from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';

export default function ProductDetailModal({
  visible,
  product,
  onClose,
  onEdit,
  onDelete,
}) {
  if (!product) return null;

  const handleDelete = () => {
    Alert.alert(
      'Delete Product',
      `Are you sure you want to delete "${product.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            onClose();
            onDelete?.(product.id);
          },
        },
      ]
    );
  };

  const formattedDate = product.created_at
    ? new Date(product.created_at).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.card}>
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.headerTitle}>Part Specifications</Text>
              <Text style={styles.brandSubtitle}>PATEL MOTORS</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn} activeOpacity={0.7}>
              <Ionicons name="close" size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.scrollBody} showsVerticalScrollIndicator={false}>
            {/* Elegant Image Showcase */}
            <View style={styles.imageCard}>
              {product.image_base64 ? (
                <Image
                  source={{ uri: product.image_base64 }}
                  style={styles.image}
                  resizeMode="contain"
                />
              ) : (
                <View style={styles.noImageBox}>
                  <Ionicons name="camera-outline" size={44} color={colors.primary} />
                  <Text style={styles.noImageText}>No photo attached</Text>
                </View>
              )}
            </View>

            {/* Product Title & Date */}
            <View style={styles.titleSection}>
              <Text style={styles.productName}>{product.name}</Text>
              {formattedDate && (
                <View style={styles.datePill}>
                  <Ionicons name="calendar-outline" size={12} color={colors.textSecondary} style={{ marginRight: 4 }} />
                  <Text style={styles.dateText}>Added on {formattedDate}</Text>
                </View>
              )}
            </View>

            {/* Compact 3-Column Specifications Grid */}
            <View style={styles.specsContainer}>
              <Text style={styles.specsHeader}>TECHNICAL DATA</Text>

              <View style={styles.specsGridRow}>
                {/* 1. Thickness / Gauge */}
                <View style={[styles.specTile, styles.specTileHighlight]}>
                  <Text style={[styles.specTileLabel, styles.labelHighlight]}>THICKNESS</Text>
                  <Text style={[styles.specTileValue, styles.valueHighlight]}>
                    {product.gauge || '—'}
                  </Text>
                </View>

                {/* 2. Packing Weight */}
                <View style={styles.specTile}>
                  <Text style={styles.specTileLabel}>PACK WT</Text>
                  <Text style={styles.specTileValue}>
                    {product.packing_weight || '—'}
                  </Text>
                </View>

                {/* 3. Raw Weight */}
                <View style={styles.specTile}>
                  <Text style={styles.specTileLabel}>RAW WT</Text>
                  <Text style={styles.specTileValue}>
                    {product.raw_weight || '—'}
                  </Text>
                </View>
              </View>
            </View>
          </ScrollView>

          {/* Bottom Action Buttons (Always clearly visible) */}
          <View style={styles.footer}>
            <TouchableOpacity
              style={[styles.btn, styles.deleteBtn]}
              onPress={handleDelete}
              activeOpacity={0.8}
            >
              <Ionicons name="trash-outline" size={17} color={colors.danger} />
              <Text style={styles.deleteBtnText}>Delete</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.btn, styles.editBtn]}
              onPress={() => {
                onClose();
                onEdit?.(product);
              }}
              activeOpacity={0.85}
            >
              <Ionicons name="create-outline" size={17} color="#FFFFFF" />
              <Text style={styles.editBtnText}>Edit Details</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(5, 19, 54, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 18,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    width: '100%',
    maxWidth: 420,
    maxHeight: '88%',
    overflow: 'hidden',
    shadowColor: '#051336',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 18,
    elevation: 10,
    borderWidth: 1.5,
    borderColor: colors.chromeBorder,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.chromeBorder,
    backgroundColor: '#FFFFFF',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: colors.textPrimary,
    letterSpacing: 0.2,
  },
  brandSubtitle: {
    fontSize: 9,
    fontWeight: '800',
    color: colors.primaryHighlight,
    letterSpacing: 0.8,
    marginTop: 1,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollBody: {
    paddingHorizontal: 18,
    paddingTop: 14,
  },
  imageCard: {
    width: '100%',
    height: 190,
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.chromeBorder,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  noImageBox: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  noImageText: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
    marginTop: 6,
  },
  titleSection: {
    marginBottom: 14,
  },
  productName: {
    fontSize: 19,
    fontWeight: '900',
    color: colors.textPrimary,
    lineHeight: 25,
    marginBottom: 6,
  },
  datePill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  dateText: {
    fontSize: 11,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  specsContainer: {
    marginBottom: 16,
  },
  specsHeader: {
    fontSize: 10,
    fontWeight: '900',
    color: colors.textSecondary,
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  specsGridRow: {
    flexDirection: 'row',
    gap: 8,
  },
  specTile: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: colors.chromeBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  specTileHighlight: {
    backgroundColor: colors.primarySurface,
    borderColor: '#C7D9FD',
  },
  specTileLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: colors.textSecondary,
    letterSpacing: 0.5,
    marginBottom: 4,
    textAlign: 'center',
  },
  labelHighlight: {
    color: colors.primary,
  },
  specTileValue: {
    fontSize: 15,
    fontWeight: '900',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  valueHighlight: {
    color: colors.primary,
  },
  footer: {
    flexDirection: 'row',
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: colors.chromeBorder,
    backgroundColor: '#FFFFFF',
    gap: 10,
  },
  btn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  deleteBtn: {
    backgroundColor: colors.dangerLight,
  },
  deleteBtnText: {
    color: colors.danger,
    fontWeight: '800',
    fontSize: 13,
  },
  editBtn: {
    backgroundColor: colors.primary,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  editBtnText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 13,
  },
});
