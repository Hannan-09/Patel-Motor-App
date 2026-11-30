import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';

const LOGO_IMG = require('../../assets/logo.png');

export default function Header({
  title,
  subtitle,
  showBack = false,
  onBack,
  rightButtonIcon,
  rightButtonLabel,
  onRightPress,
  isHome = false,
  // Selection mode props for home screen
  isSelectMode = false,
  selectedCount = 0,
  onToggleSelectMode,
  onDeleteSelected,
}) {
  return (
    <View style={styles.container}>
      {isHome ? (
        // Top row with Circular Logo on Top-Left and Action Buttons on Top-Right
        <View style={styles.homeTopRow}>
          {/* Top Left: Circular PM Logo Emblem + Title */}
          <View style={styles.logoBadgeContainer}>
            <View style={styles.circleLogoBox}>
              <Image
                source={LOGO_IMG}
                style={styles.circleLogoImage}
                resizeMode="contain"
              />
            </View>
            <View style={styles.brandTitleBox}>
              <Text style={styles.brandTitleText}>PATEL MOTORS</Text>
            </View>
          </View>

          {/* Top Right: Actions (No overlap, strict flexShrink: 0) */}
          <View style={styles.homeActionsRow}>
            {isSelectMode ? (
              // Selection Mode Active: Cancel and Delete Buttons
              <>
                <TouchableOpacity
                  style={styles.cancelBtn}
                  onPress={onToggleSelectMode}
                  activeOpacity={0.8}
                >
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.batchDeleteBtn,
                    selectedCount === 0 && styles.batchDeleteBtnDisabled,
                  ]}
                  onPress={onDeleteSelected}
                  disabled={selectedCount === 0}
                  activeOpacity={0.85}
                >
                  <Ionicons name="trash" size={14} color="#FFFFFF" style={{ marginRight: 3 }} />
                  <Text style={styles.batchDeleteText}>
                    Delete ({selectedCount})
                  </Text>
                </TouchableOpacity>
              </>
            ) : (
              // Normal Mode: Select Button + Category Button
              <>
                {onToggleSelectMode && (
                  <TouchableOpacity
                    style={styles.selectBtn}
                    onPress={onToggleSelectMode}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="checkbox-outline" size={15} color="#FFFFFF" style={{ marginRight: 3 }} />
                    <Text style={styles.selectBtnText}>Select</Text>
                  </TouchableOpacity>
                )}

                {onRightPress && (
                  <TouchableOpacity
                    style={styles.newCatBtn}
                    onPress={onRightPress}
                    activeOpacity={0.85}
                  >
                    <Ionicons name="add" size={17} color="#FFFFFF" />
                    <Text style={styles.newCatBtnText}>Category</Text>
                  </TouchableOpacity>
                )}
              </>
            )}
          </View>
        </View>
      ) : (
        // Category Details Screen Header (Clean: Back Button + Title + Add Product Button)
        <View style={styles.innerHeader}>
          <View style={styles.innerLeft}>
            {showBack && (
              <TouchableOpacity
                onPress={onBack}
                style={styles.backButton}
                activeOpacity={0.7}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
              </TouchableOpacity>
            )}
            <View style={styles.headerTitles}>
              <Text style={styles.innerTitle}>
                {title}
              </Text>
              {subtitle ? (
                <Text style={styles.innerSubtitle}>
                  {subtitle}
                </Text>
              ) : null}
            </View>
          </View>

          {/* Right Action Button: Add Product Only (Delete removed as requested) */}
          <View style={styles.innerRightActions}>
            {onRightPress && rightButtonIcon && (
              <TouchableOpacity
                style={styles.newCatBtn}
                onPress={onRightPress}
                activeOpacity={0.85}
              >
                <Ionicons name={rightButtonIcon} size={17} color="#FFFFFF" />
                {rightButtonLabel ? (
                  <Text style={styles.newCatBtnText}>{rightButtonLabel}</Text>
                ) : null}
              </TouchableOpacity>
            )}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.primary,
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
    shadowColor: '#051336',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 8,
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 14,
  },
  homeTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  logoBadgeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
    marginRight: 10,
  },
  circleLogoBox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#C7D9FD',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.18,
    shadowRadius: 3,
    elevation: 3,
    marginRight: 8,
  },
  circleLogoImage: {
    width: 32,
    height: 32,
  },
  brandTitleBox: {
    justifyContent: 'center',
  },
  brandTitleText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  homeActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
    gap: 6,
  },
  selectBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  selectBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  newCatBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primaryHighlight,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 10,
    shadowColor: colors.primaryHighlight,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 4,
    elevation: 3,
  },
  newCatBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
    marginLeft: 3,
  },
  cancelBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
  },
  cancelBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  batchDeleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.danger,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 10,
    shadowColor: colors.danger,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 4,
    elevation: 3,
  },
  batchDeleteBtnDisabled: {
    opacity: 0.5,
  },
  batchDeleteText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  innerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  innerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 10,
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  headerTitles: {
    flex: 1,
  },
  innerTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 0.2,
    lineHeight: 22,
  },
  innerSubtitle: {
    color: '#CBD5E1',
    fontSize: 11,
    fontWeight: '500',
    marginTop: 2,
  },
  innerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
