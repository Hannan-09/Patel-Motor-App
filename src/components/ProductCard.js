import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';

export default function ProductCard({ product, onPress }) {
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => onPress?.(product)}
      activeOpacity={0.82}
    >
      {/* Metallic Accent Bar on the Left */}
      <View style={styles.leftAccentBar} />

      {/* Center-Left Product Image Thumbnail */}
      <View style={styles.imageWrapper}>
        {product.image_base64 ? (
          <Image
            source={{ uri: product.image_base64 }}
            style={styles.image}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.placeholderContainer}>
            <Ionicons name="camera-outline" size={24} color={colors.primary} />
          </View>
        )}
      </View>

      {/* Middle: Product Name & Specs Pills (Thick: X, Pack: Y, Raw: Z) */}
      <View style={styles.infoCol}>
        <Text style={styles.productName}>
          {product.name}
        </Text>

        {/* Uniform Specifications Row */}
        <View style={styles.specsRow}>
          {/* Thick / Gauge Tag (No icon, uniform styling) */}
          {product.gauge ? (
            <View style={styles.specPill}>
              <Text style={styles.specLabel}>Thick: </Text>
              <Text style={styles.specValue}>{product.gauge}</Text>
            </View>
          ) : null}

          {/* Packing Weight Tag */}
          {product.packing_weight ? (
            <View style={styles.specPill}>
              <Text style={styles.specLabel}>Pack: </Text>
              <Text style={styles.specValue}>{product.packing_weight}</Text>
            </View>
          ) : null}

          {/* Raw Weight Tag */}
          {product.raw_weight ? (
            <View style={styles.specPill}>
              <Text style={styles.specLabel}>Raw: </Text>
              <Text style={styles.specValue}>{product.raw_weight}</Text>
            </View>
          ) : null}
        </View>
      </View>

      {/* Right Chevron Button */}
      <View style={styles.chevronButton}>
        <Ionicons name="chevron-forward" size={18} color={colors.primary} />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    marginHorizontal: 16,
    marginBottom: 11,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderWidth: 1.5,
    borderColor: colors.chromeBorder,
    shadowColor: '#0A2566',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
    overflow: 'hidden',
  },
  leftAccentBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 5,
    backgroundColor: colors.primary,
  },
  imageWrapper: {
    width: 68,
    height: 68,
    borderRadius: 14,
    backgroundColor: '#0A192F',
    overflow: 'hidden',
    marginLeft: 6,
    marginRight: 12,
    borderWidth: 1,
    borderColor: colors.chromeBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholderContainer: {
    width: '100%',
    height: '100%',
    backgroundColor: colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoCol: {
    flex: 1,
    justifyContent: 'center',
    paddingRight: 6,
  },
  productName: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.textPrimary,
    lineHeight: 20,
    marginBottom: 6,
  },
  specsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  specPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  specLabel: {
    fontSize: 11,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  specValue: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  chevronButton: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 4,
  },
});
