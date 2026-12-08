import { Stack, useLocalSearchParams } from 'expo-router';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import FloatingCartBar, { FLOATING_CART_BAR_SPACE } from '@/components/FloatingCartBar';
import ProductCard from '@/components/ProductCard';
import { Brand } from '@/constants/theme';
import { useCart } from '@/context/CartContext';
import { categories } from '@/data/categories';
import { products } from '@/data/products';
import type { Product } from '@/types/product';

type GridCell = {
  key: string;
  product: Product | null; // null = layout-only filler cell
};

export default function CategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { totalItems } = useCart();

  const category = categories.find((item) => item.id === id);
  const categoryProducts = products.filter((product) => product.category_id === id);

  // With an odd number of products, add an empty cell so the last card keeps half width.
  // It only exists in the UI list; it is never a product.
  const gridCells: GridCell[] = categoryProducts.map((product) => ({ key: product.id, product }));
  if (gridCells.length % 2 !== 0) {
    gridCells.push({ key: 'empty-cell', product: null });
  }

  // While the floating cart bar is visible, pad the list so the last row can scroll above it.
  const isCartBarVisible = totalItems > 0;
  const listBottomPadding = insets.bottom + (isCartBarVisible ? FLOATING_CART_BAR_SPACE : 24);
  const productCountLabel = `${categoryProducts.length} ${
    categoryProducts.length === 1 ? 'product' : 'products'
  } available`;

  return (
    // flex: 1 parent; the bar is positioned absolutely inside it, as a sibling of the list.
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      <Stack.Screen options={{ title: category?.name ?? 'Category' }} />

      {category ? (
        <FlatList
          data={gridCells}
          keyExtractor={(cell) => cell.key}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={[styles.listContent, { paddingBottom: listBottomPadding }]}
          ListHeaderComponent={
            <View style={styles.header}>
              <Text style={styles.heading}>{category.name}</Text>
              <Text style={styles.subheading}>{productCountLabel}</Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.cell}>
              {item.product ? <ProductCard product={item.product} /> : null}
            </View>
          )}
          ListEmptyComponent={
            <Text style={styles.emptyText}>
              No products in this category yet. Check back after the next restock!
            </Text>
          }
        />
      ) : (
        <View style={styles.notFound}>
          <Text style={styles.heading}>Category not found</Text>
          <Text style={styles.subheading}>No category exists with ID: {id ?? 'unknown'}</Text>
        </View>
      )}

      <FloatingCartBar />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Brand.pageBackground,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  header: {
    marginBottom: 16,
  },
  heading: {
    fontSize: 24,
    fontWeight: '800',
    color: Brand.textDark,
  },
  subheading: {
    marginTop: 4,
    fontSize: 14,
    color: Brand.textMuted,
  },
  row: {
    gap: 12,
    marginBottom: 12,
  },
  cell: {
    flex: 1,
    minWidth: 0,
  },
  emptyText: {
    marginTop: 32,
    fontSize: 15,
    color: Brand.textMuted,
    textAlign: 'center',
  },
  notFound: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
});
