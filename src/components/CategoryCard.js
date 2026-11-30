import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';

export default function CategoryCard({
  category,
  onPress,
  isSelectMode = false,
  isSelected = false,
  onToggleSelect,
}) {
  const count = category.product_count || 0;

  const handlePress = () => {
    if (isSelectMode) {
      onToggleSelect?.(category.id);
    } else {
      onPress?.(category);
    }
  };

  return (
    <TouchableOpacity
      style={[
        styles.card,
        isSelected && styles.cardSelected,
      ]}
      onPress={handlePress}
      activeOpacity={0.82}
    >
      {/* Accent Bar */}
      <View style={[styles.leftAccentBar, isSelected && styles.accentBarSelected]} />

      {/* Selection Checkbox OR Category Icon */}
      {isSelectMode ? (
        <TouchableOpacity
          style={[styles.checkboxContainer, isSelected && styles.checkboxSelected]}
          onPress={() => onToggleSelect?.(category.id)}
          activeOpacity={0.7}
        >
          {isSelected && (
            <Ionicons name="checkmark" size={18} color="#FFFFFF" />
          )}
        </TouchableOpacity>
      ) : (
        <View style={styles.emblemContainer}>
          <Ionicons name="car-sport" size={22} color={colors.primary} />
        </View>
      )}

      {/* Category Info (Full Name, No Truncation) */}
      <View style={styles.infoCol}>
        <Text style={styles.categoryName}>
          {category.name}
        </Text>
        <View style={styles.metaRow}>
          <View style={[styles.countBadge, count > 0 ? styles.countBadgeActive : styles.countBadgeEmpty]}>
            <View style={[styles.dotIndicator, count > 0 ? styles.dotActive : styles.dotEmpty]} />
            <Text style={[styles.countText, count > 0 ? styles.countTextActive : styles.countTextEmpty]}>
              {count} {count === 1 ? 'Product' : 'Products'}
            </Text>
          </View>
        </View>
      </View>

      {/* Right Chevron (Only when not in select mode) */}
      {!isSelectMode && (
        <View style={styles.chevronButton}>
          <Ionicons name="chevron-forward" size={18} color={colors.primary} />
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    marginHorizontal: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderWidth: 1.5,
    borderColor: colors.chromeBorder,
    shadowColor: '#0A2566',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
    overflow: 'hidden',
  },
  cardSelected: {
    borderColor: colors.primaryHighlight,
    backgroundColor: '#F8FAFF',
  },
  leftAccentBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 5,
    backgroundColor: colors.primary,
  },
  accentBarSelected: {
    backgroundColor: colors.primaryHighlight,
    width: 6,
  },
  emblemContainer: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: colors.primarySurface,
    borderWidth: 1.5,
    borderColor: '#D0E1FD',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 6,
    marginRight: 14,
  },
  checkboxContainer: {
    width: 32,
    height: 32,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.textMuted,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
    marginRight: 14,
  },
  checkboxSelected: {
    borderColor: colors.primaryHighlight,
    backgroundColor: colors.primaryHighlight,
  },
  infoCol: {
    flex: 1,
    justifyContent: 'center',
    paddingRight: 6,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: 0.2,
    lineHeight: 22,
    marginBottom: 6,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  countBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 20,
    borderWidth: 1,
  },
  countBadgeActive: {
    backgroundColor: '#EEF4FF',
    borderColor: '#C7D9FD',
  },
  countBadgeEmpty: {
    backgroundColor: '#F1F5F9',
    borderColor: '#E2E8F0',
  },
  dotIndicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  dotActive: {
    backgroundColor: colors.primaryHighlight,
  },
  dotEmpty: {
    backgroundColor: colors.textMuted,
  },
  countText: {
    fontSize: 12,
    fontWeight: '700',
  },
  countTextActive: {
    color: colors.primary,
  },
  countTextEmpty: {
    color: colors.textSecondary,
  },
  chevronButton: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
