import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import ProductCard from '@/components/ProductCard';
import { Brand } from '@/constants/theme';
import { categories } from '@/data/categories';
import { products, type Product } from '@/data/products';
import { showAlert } from '@/utils/show-alert';

// A row in the two-column grid: a real product, or a layout-only filler (product: null)
// that keeps the last card half-width when a category has an odd number of products.
type GridCell = {
  key: string;
  product: Product | null;
};

// One dynamic screen for every category. The file name [id] makes `id` a route parameter:
// /category/1 → id = '1', /category/4 → id = '4', /category/999 → id = '999'.
export default function CategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  // find returns the one matching category, or undefined when the id is unknown.
  const category = categories.find((item) => item.id === id);
  // filter keeps every product linked to this category (zero, one or many).
  const categoryProducts = products.filter((product) => product.categoryId === id);

  const gridCells: GridCell[] = categoryProducts.map((product) => ({ key: product.id, product }));
  if (gridCells.length % 2 !== 0) {
    gridCells.push({ key: 'filler-cell', product: null }); // UI only, never counted as a product
  }

  // Placeholder only: there is no cart yet, so ADD just confirms which product was pressed.
  const handleAdd = (product: Product) => {
    showAlert('Cart coming soon', `${product.name} (₹${product.price}) can be added once the cart arrives.`);
  };

  // Opened from a deep link there is no screen to go back to, so fall back to Home.
  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

  // Invalid id: a different view from the empty-category state below.
  if (!category) {
    return (
      <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
        <Stack.Screen options={{ title: 'Category' }} />
        <View style={styles.centered}>
          <Text style={styles.bigEmoji}>🔎</Text>
          <Text style={styles.heading}>Category not found</Text>
          <Text style={styles.centeredText}>
            No category exists with ID “{id ?? 'unknown'}”. It may have been removed, or the link is
            wrong.
          </Text>
          <Pressable
            style={({ pressed }) => [styles.homeButton, pressed && styles.homeButtonPressed]}
            onPress={goBack}
            accessibilityRole="button"
            accessibilityLabel="Back to Home">
            <Text style={styles.homeButtonText}>Back to Home</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const countLabel = `${categoryProducts.length} ${categoryProducts.length === 1 ? 'product' : 'products'}`;

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      <Stack.Screen options={{ title: category.name }} />
      <FlatList
        data={gridCells}
        keyExtractor={(cell) => cell.key}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + 24 }]}
        renderItem={({ item }) => (
          <View style={styles.cell}>
            {item.product ? <ProductCard product={item.product} onAdd={handleAdd} /> : null}
          </View>
        )}
        ListHeaderComponent={
          <View style={styles.hero}>
            <Image source={{ uri: category.image }} style={styles.heroImage} resizeMode="cover" />
            <View style={styles.heroText}>
              <Text style={styles.heading}>{category.name}</Text>
              {/* counts real products only, never the filler cell */}
              <Text style={styles.subheading}>{countLabel}</Text>
            </View>
          </View>
        }
        ListEmptyComponent={
          // A real category whose shelf is empty: not an error, so no "not found" wording.
          <View style={styles.empty}>
            <Text style={styles.bigEmoji}>📦</Text>
            <Text style={styles.emptyTitle}>No products here yet</Text>
            <Text style={styles.centeredText}>
              {category.name} is a real category, but its shelf is empty right now. Check back after
              the next restock.
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Brand.pageBackground,
  },
  listContent: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 16,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Brand.border,
    backgroundColor: Brand.card,
  },
  heroImage: {
    width: 72,
    height: 72,
    borderRadius: 12,
    backgroundColor: Brand.imageBackground,
  },
  heroText: {
    flex: 1,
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
    flex: 1, // both columns share the row equally
    minWidth: 0,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 48,
    paddingHorizontal: 24,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Brand.textDark,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    gap: 8,
  },
  bigEmoji: {
    fontSize: 40,
  },
  centeredText: {
    fontSize: 15,
    lineHeight: 21,
    color: Brand.textMuted,
    textAlign: 'center',
  },
  homeButton: {
    marginTop: 12,
    paddingVertical: 12,
    paddingHorizontal: 22,
    borderRadius: 12,
    backgroundColor: Brand.navy,
  },
  homeButtonPressed: {
    opacity: 0.85,
  },
  homeButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
