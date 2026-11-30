import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { supabase } from '../utils/supabase';
import Header from '../components/Header';
import CategoryCard from '../components/CategoryCard';
import AddCategoryModal from '../components/AddCategoryModal';

export default function CategoriesScreen({ onSelectCategory }) {
  const [categories, setCategories] = useState([]);
  const [totalProducts, setTotalProducts] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [modalVisible, setModalVisible] = useState(false);

  // Selection mode for batch delete
  const [isSelectMode, setIsSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);

  const fetchCategories = useCallback(async () => {
    try {
      const { data: catData, error: catError } = await supabase
        .from('categories')
        .select('id, name, created_at')
        .order('created_at', { ascending: false });

      if (catError) throw catError;

      const { data: prodData, error: prodError } = await supabase
        .from('products')
        .select('category_id');

      if (prodError) throw prodError;

      const counts = {};
      (prodData || []).forEach((p) => {
        counts[p.category_id] = (counts[p.category_id] || 0) + 1;
      });

      const formatted = (catData || []).map((c) => ({
        ...c,
        product_count: counts[c.id] || 0,
      }));

      setCategories(formatted);
      setTotalProducts((prodData || []).length);
    } catch (err) {
      console.error('Error fetching categories:', err);
      Alert.alert(
        'Database Notice',
        err.message || 'Make sure you have run the SQL setup script in Supabase SQL editor.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchCategories();
  };

  const handleToggleSelectMode = () => {
    setIsSelectMode((prev) => !prev);
    setSelectedIds([]);
  };

  const handleToggleCategorySelect = (categoryId) => {
    setSelectedIds((prev) =>
      prev.includes(categoryId)
        ? prev.filter((id) => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  const handleDeleteSelected = () => {
    if (selectedIds.length === 0) return;

    Alert.alert(
      'Delete Selected Categories',
      `Are you sure you want to delete ${selectedIds.length} selected ${
        selectedIds.length === 1 ? 'category' : 'categories'
      } and all their products?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              setLoading(true);
              const { error } = await supabase
                .from('categories')
                .delete()
                .in('id', selectedIds);

              if (error) throw error;

              setSelectedIds([]);
              setIsSelectMode(false);
              await fetchCategories();
            } catch (err) {
              console.error('Batch delete error:', err);
              Alert.alert('Error', err.message || 'Could not delete selected categories.');
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const filteredCategories = categories.filter((c) =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase().trim())
  );

  return (
    <View style={styles.container}>
      {/* Brand Header with Circular Logo, Select & Add Buttons */}
      <Header
        isHome={true}
        isSelectMode={isSelectMode}
        selectedCount={selectedIds.length}
        onToggleSelectMode={handleToggleSelectMode}
        onDeleteSelected={handleDeleteSelected}
        onRightPress={() => setModalVisible(true)}
      />

      {/* Stats Bar - Exactly 2 Stats: Total Categories & Total Products */}
      <View style={styles.statsBar}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{categories.length}</Text>
          <Text style={styles.statLabel}>TOTAL CATEGORIES</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{totalProducts}</Text>
          <Text style={styles.statLabel}>TOTAL PRODUCTS</Text>
        </View>
      </View>

      {/* Search Input Box */}
      <View style={styles.searchWrapper}>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={19} color={colors.primary} style={{ marginRight: 10 }} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search parts, categories..."
            placeholderTextColor={colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            clearButtonMode="while-editing"
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Ionicons name="close-circle" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      {/* Section Header */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>
          {isSelectMode ? 'SELECT CATEGORIES TO DELETE' : 'PART CATEGORIES'}
        </Text>
        <Text style={styles.sectionCount}>
          {filteredCategories.length} {filteredCategories.length === 1 ? 'Category' : 'Categories'}
        </Text>
      </View>

      {/* Categories List */}
      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Loading Patel Motors Catalog...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredCategories}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <CategoryCard
              category={item}
              onPress={onSelectCategory}
              isSelectMode={isSelectMode}
              isSelected={selectedIds.includes(item.id)}
              onToggleSelect={handleToggleCategorySelect}
            />
          )}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <View style={styles.emptyIconCircle}>
                <Ionicons name="car-outline" size={44} color={colors.primary} />
              </View>
              <Text style={styles.emptyTitle}>
                {searchQuery ? 'No categories matched' : 'No Categories Added Yet'}
              </Text>
              <Text style={styles.emptySubtitle}>
                {searchQuery
                  ? 'Try searching with a different category or part name'
                  : 'Start building your catalog by tapping "+ New Category" above.'}
              </Text>
              {!searchQuery && (
                <TouchableOpacity
                  style={styles.emptyCreateBtn}
                  onPress={() => setModalVisible(true)}
                  activeOpacity={0.85}
                >
                  <Ionicons name="add-circle" size={19} color="#FFFFFF" style={{ marginRight: 6 }} />
                  <Text style={styles.emptyCreateBtnText}>Create Category</Text>
                </TouchableOpacity>
              )}
            </View>
          }
        />
      )}

      {/* Add Category Modal */}
      <AddCategoryModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSuccess={fetchCategories}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  statsBar: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: 14,
    borderRadius: 16,
    paddingVertical: 14,
    borderWidth: 1.5,
    borderColor: colors.chromeBorder,
    shadowColor: '#0A2566',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statNumber: {
    fontSize: 22,
    fontWeight: '900',
    color: colors.primary,
    letterSpacing: 0.4,
  },
  statLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.textSecondary,
    letterSpacing: 0.8,
    marginTop: 3,
  },
  statDivider: {
    width: 1.5,
    height: '70%',
    backgroundColor: colors.chromeBorder,
    alignSelf: 'center',
  },
  searchWrapper: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 6,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: colors.chromeBorder,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    shadowColor: '#0A2566',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 8,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '900',
    color: colors.textSecondary,
    letterSpacing: 1,
  },
  sectionCount: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primary,
  },
  listContent: {
    paddingBottom: 30,
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  loadingText: {
    marginTop: 14,
    fontSize: 14,
    color: colors.textSecondary,
    fontWeight: '700',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 24,
  },
  emptyIconCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: colors.primarySurface,
    borderWidth: 2,
    borderColor: '#C7D9FD',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: 20,
  },
  emptyCreateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 14,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  emptyCreateBtnText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 14,
  },
});
