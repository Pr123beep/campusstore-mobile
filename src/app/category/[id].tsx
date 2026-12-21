import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ProductCard from '@/components/ProductCard';
import { Brand } from '@/constants/theme';
import { categories } from '@/data/categories';
import { products, type Product } from '@/data/products';
import { showAlert } from '@/utils/show-alert';

// One dynamic screen for every category. The file name [id] makes `id` a route parameter:
// /category/1 → id = '1', /category/4 → id = '4', /category/999 → id = '999'.
export default function CategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  // find returns the one matching category, or undefined when the id is unknown.
  const category = categories.find((item) => item.id === id);
  // filter keeps every product linked to this category (zero, one or many).
  const categoryProducts = products.filter((product) => product.categoryId === id);

  // Placeholder only: there is no cart yet, so ADD just confirms which product was pressed.
  const handleAdd = (product: Product) => {
    showAlert('Cart coming soon', `${product.name} (₹${product.price}) can be added once the cart arrives.`);
  };

  // Opened from a deep link there is no screen to go back to, so fall back to Home.
  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
      {/* Optional chaining + nullish fallback: no crash and a sensible title for unknown ids. */}
      <Stack.Screen options={{ title: category?.name ?? 'Category' }} />

      {category ? (
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.hero}>
            <Image source={{ uri: category.image }} style={styles.heroImage} resizeMode="cover" />
            <View style={styles.heroText}>
              <Text style={styles.heading}>{category.name}</Text>
              <Text style={styles.subheading}>
                {categoryProducts.length} {categoryProducts.length === 1 ? 'product' : 'products'}
              </Text>
            </View>
          </View>

          {/* ScrollView + map for now; A5 swaps this for a FlatList. id is the stable key. */}
          <View style={styles.grid}>
            {categoryProducts.map((product) => (
              <View key={product.id} style={styles.cell}>
                <ProductCard product={product} onAdd={handleAdd} />
              </View>
            ))}
          </View>
        </ScrollView>
      ) : (
        <View style={styles.notFound}>
          <Text style={styles.notFoundEmoji}>🔎</Text>
          <Text style={styles.heading}>Category not found</Text>
          <Text style={styles.notFoundText}>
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
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Brand.pageBackground,
  },
  content: {
    padding: 16,
    paddingBottom: 32,
    gap: 16,
  },
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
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
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6, // cancels the cell padding so cards line up with the header
    rowGap: 12,
  },
  cell: {
    width: '50%', // two cards per row
    paddingHorizontal: 6,
  },
  notFound: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    gap: 8,
  },
  notFoundEmoji: {
    fontSize: 40,
  },
  notFoundText: {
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
