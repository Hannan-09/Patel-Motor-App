import React, { useState, useEffect, useCallback, useRef } from 'react';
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
import ProductCard from '../components/ProductCard';
import AddEditProductModal from '../components/AddEditProductModal';
import ProductDetailModal from '../components/ProductDetailModal';

const PAGE_SIZE = 20;

export default function ProductsScreen({ category, onBack }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');

  // Modals
  const [addEditVisible, setAddEditVisible] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [detailVisible, setDetailVisible] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const searchTimeoutRef = useRef(null);

  const fetchProducts = useCallback(
    async (pageNumber = 0, isRefresh = false, search = searchQuery) => {
      try {
        if (pageNumber === 0) {
          if (!isRefresh) setLoading(true);
        } else {
          setLoadingMore(true);
        }

        const from = pageNumber * PAGE_SIZE;
        const to = from + PAGE_SIZE - 1;

        let query = supabase
          .from('products')
          .select('*')
          .eq('category_id', category.id)
          .order('created_at', { ascending: false })
          .range(from, to);

        const trimmedSearch = search.trim();
        if (trimmedSearch) {
          query = query.or(
            `name.ilike.%${trimmedSearch}%,gauge.ilike.%${trimmedSearch}%,packing_weight.ilike.%${trimmedSearch}%`
          );
        }

        const { data, error } = await query;

        if (error) throw error;

        const fetched = data || [];

        if (isRefresh || pageNumber === 0) {
          setProducts(fetched);
        } else {
          setProducts((prev) => [...prev, ...fetched]);
        }

        setHasMore(fetched.length === PAGE_SIZE);
        setPage(pageNumber);
      } catch (err) {
        console.error('Error fetching products:', err);
        Alert.alert('Database Notice', err.message || 'Could not load products.');
      } finally {
        setLoading(false);
        setRefreshing(false);
        setLoadingMore(false);
      }
    },
    [category.id, searchQuery]
  );

  useEffect(() => {
    fetchProducts(0, false, searchQuery);
  }, [category.id]);

  const onRefresh = () => {
    setRefreshing(true);
    setHasMore(true);
    fetchProducts(0, true, searchQuery);
  };

  const handleLoadMore = () => {
    if (!loading && !loadingMore && hasMore) {
      fetchProducts(page + 1, false, searchQuery);
    }
  };

  const handleSearchChange = (text) => {
    setSearchQuery(text);
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    searchTimeoutRef.current = setTimeout(() => {
      setHasMore(true);
      fetchProducts(0, false, text);
    }, 350);
  };

  const handleDeleteCategory = () => {
    Alert.alert(
      'Delete Category',
      `Are you sure you want to delete category "${category.name}" and all its products?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const { error } = await supabase
                .from('categories')
                .delete()
                .eq('id', category.id);

              if (error) throw error;
              onBack?.();
            } catch (err) {
              console.error('Delete category error:', err);
              Alert.alert('Error', err.message || 'Could not delete category.');
            }
          },
        },
      ]
    );
  };

  const handleDeleteProduct = async (productId) => {
    try {
      const { error } = await supabase.from('products').delete().eq('id', productId);
      if (error) throw error;
      setProducts((prev) => prev.filter((p) => p.id !== productId));
    } catch (err) {
      console.error('Delete product error:', err);
      Alert.alert('Error', err.message || 'Could not delete product.');
    }
  };

  const handleOpenAdd = () => {
    setEditingProduct(null);
    setAddEditVisible(true);
  };

  const handleOpenEdit = (prod) => {
    setEditingProduct(prod);
    setAddEditVisible(true);
  };

  const handleOpenDetail = (prod) => {
    setSelectedProduct(prod);
    setDetailVisible(true);
  };

  return (
    <View style={styles.container}>
      {/* Category Header with Full Name */}
      <Header
        title={category.name}
        subtitle="Patel Motors Inventory Catalog"
        showBack={true}
        onBack={onBack}
        rightButtonIcon="add"
        rightButtonLabel="Add Product"
        onRightPress={handleOpenAdd}
      />

      {/* Search Input Bar */}
      <View style={styles.searchWrapper}>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={19} color={colors.primary} style={{ marginRight: 10 }} />
          <TextInput
            style={styles.searchInput}
            placeholder={`Search name, gauge, weight in ${category.name}...`}
            placeholderTextColor={colors.textMuted}
            value={searchQuery}
            onChangeText={handleSearchChange}
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => handleSearchChange('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Ionicons name="close-circle" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      {/* Pagination Status Bar */}
      <View style={styles.statusBar}>
        <Text style={styles.statusTitle}>PARTS LIST</Text>
        <View style={styles.countTag}>
          <Text style={styles.countTagText}>
            Showing {products.length} {products.length === 1 ? 'item' : 'items'} (20/page)
          </Text>
        </View>
      </View>

      {/* Products Compact List */}
      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Loading products for {category.name}...</Text>
        </View>
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <ProductCard
              product={item}
              onPress={handleOpenDetail}
            />
          )}
          contentContainerStyle={styles.listContent}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.3}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          }
          ListFooterComponent={
            loadingMore ? (
              <View style={styles.footerLoader}>
                <ActivityIndicator size="small" color={colors.primary} />
                <Text style={styles.footerLoaderText}>Loading next 20 products...</Text>
              </View>
            ) : null
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <View style={styles.emptyIconCircle}>
                <Ionicons name="cube-outline" size={44} color={colors.primary} />
              </View>
              <Text style={styles.emptyTitle}>
                {searchQuery ? 'No parts match your search' : 'No Products Added Yet'}
              </Text>
              <Text style={styles.emptySubtitle}>
                {searchQuery
                  ? 'Try searching with a different name or gauge number.'
                  : 'Tap "+ Add Product" to add parts with photo, packing weight, raw weight & gauge.'}
              </Text>
              {!searchQuery && (
                <TouchableOpacity style={styles.emptyCreateBtn} onPress={handleOpenAdd} activeOpacity={0.85}>
                  <Ionicons name="add-circle" size={19} color="#FFFFFF" style={{ marginRight: 6 }} />
                  <Text style={styles.emptyCreateBtnText}>Add First Product</Text>
                </TouchableOpacity>
              )}
            </View>
          }
        />
      )}

      {/* Floating Action Button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={handleOpenAdd}
        activeOpacity={0.85}
      >
        <Ionicons name="add" size={28} color="#FFFFFF" />
      </TouchableOpacity>

      {/* Add / Edit Product Modal */}
      <AddEditProductModal
        visible={addEditVisible}
        onClose={() => setAddEditVisible(false)}
        categoryId={category.id}
        categoryName={category.name}
        editingProduct={editingProduct}
        onSuccess={() => fetchProducts(0, true, searchQuery)}
      />

      {/* Product Detail Modal */}
      <ProductDetailModal
        visible={detailVisible}
        product={selectedProduct}
        onClose={() => setDetailVisible(false)}
        onEdit={handleOpenEdit}
        onDelete={handleDeleteProduct}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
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
  statusBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 10,
  },
  statusTitle: {
    fontSize: 11,
    fontWeight: '900',
    color: colors.textSecondary,
    letterSpacing: 1,
  },
  countTag: {
    backgroundColor: colors.primarySurface,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 12,
  },
  countTagText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primary,
  },
  listContent: {
    paddingBottom: 95,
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
  footerLoader: {
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  footerLoaderText: {
    fontSize: 13,
    color: colors.textSecondary,
    fontWeight: '600',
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
    textAlign: 'center',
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
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
});
