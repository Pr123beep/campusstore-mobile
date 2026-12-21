import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState, type ReactNode } from 'react';
import { ActivityIndicator, FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import FloatingCartBar, { FLOATING_CART_BAR_SPACE } from '@/components/FloatingCartBar';
import ProductCard from '@/components/ProductCard';
import { Brand } from '@/constants/theme';
import { useCart } from '@/context/CartContext';
import type { Category } from '@/types/category';
import type { Product } from '@/types/product';
import { describeLoadError } from '@/utils/load-error';
import { supabase, supabaseConfigError } from '@utils/supabase';

// Rows exactly as PostgREST returns them: bigint ids and numeric prices arrive as numbers.
type CategoryRow = { id: number; name: string; image: string };
type ProductRow = {
  id: number;
  name: string;
  image: string;
  quantity: string;
  price: number | string;
  category_id: number;
};

// Normalise once, at the edge: string ids for routes/keys, a real number for price.
const toCategory = (row: CategoryRow): Category => ({ id: String(row.id), name: row.name, image: row.image });
const toProduct = (row: ProductRow): Product => ({
  id: String(row.id),
  name: row.name,
  image: row.image,
  quantity: row.quantity,
  price: Number(row.price),
  category_id: String(row.category_id),
});

// The result of one request. `key` says which id/attempt it belongs to, so a result left over
// from a previous category is never shown for the new one (it counts as "still loading").
type LoadResult =
  | { key: string; status: 'error'; message: string }
  | { key: string; status: 'not-found' }
  | { key: string; status: 'ready'; category: Category; products: Product[] };

// A row in the two-column grid: a real product, or a layout-only filler (product: null)
// that keeps the last card half-width when a category has an odd number of products.
type GridCell = { key: string; product: Product | null };

const isValidId = (value: string | undefined): value is string => !!value && /^[1-9]\d{0,17}$/.test(value);

export default function CategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  // totalItems only reserves room for the floating bar; syncWithCatalogue keeps cart prices fresh.
  const { totalItems, syncWithCatalogue } = useCart();
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<LoadResult | null>(null);
  const requestKey = `${id}#${attempt}`;

  useEffect(() => {
    // Nothing to fetch: these cases are rendered directly below.
    if (!supabase || !isValidId(id)) return;
    const client = supabase;
    const categoryId = Number(id);
    let isActive = true; // cleared when id changes or the screen unmounts

    async function load() {
      try {
        // Two independent requests, sent together. The server does the filtering (eq), so only
        // this category's products travel over the network.
        const [categoryRes, productsRes] = await Promise.all([
          client.from('category').select('id, name, image').eq('id', categoryId).maybeSingle(),
          client
            .from('products')
            .select('id, name, image, quantity, price, category_id')
            .eq('category_id', categoryId)
            .order('name', { ascending: true }),
        ]);
        if (!isActive) return;
        const error = categoryRes.error ?? productsRes.error;
        if (error) {
          // A20: a plain sentence, not the raw error ("TypeError: Failed to fetch")
          setResult({ key: requestKey, status: 'error', message: describeLoadError(error) });
        } else if (!categoryRes.data) {
          // maybeSingle: zero rows is not an error, it is a category that does not exist.
          setResult({ key: requestKey, status: 'not-found' });
        } else {
          const products = ((productsRes.data ?? []) as ProductRow[]).map(toProduct);
          setResult({
            key: requestKey,
            status: 'ready',
            category: toCategory(categoryRes.data as CategoryRow),
            products,
          });
          // A15: rows already in the cart take the latest database version of these products,
          // so the card, the floating bar and the cart never show different prices.
          syncWithCatalogue(products);
        }
      } catch (err) {
        if (!isActive) return;
        setResult({
          key: requestKey,
          status: 'error',
          message: describeLoadError(err instanceof Error ? err : { message: 'Network request failed' }),
        });
      }
    }

    load();
    return () => {
      isActive = false;
    };
  }, [id, requestKey, syncWithCatalogue]);

  // Opened from a deep link there is no screen to go back to, so fall back to Home.
  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

  // ----- states that need no request -----
  if (!supabase) {
    return (
      <Centered title="Category">
        <Text style={styles.bigEmoji}>⚙️</Text>
        <Text style={styles.centeredHeading}>Catalogue unavailable</Text>
        <Text style={styles.centeredText}>{supabaseConfigError}</Text>
      </Centered>
    );
  }

  const current = isValidId(id) ? (result?.key === requestKey ? result : null) : ({ key: requestKey, status: 'not-found' } as const);

  if (current === null) {
    return (
      <Centered title="Category">
        <ActivityIndicator color={Brand.navy} />
        <Text style={styles.centeredText}>Loading products…</Text>
      </Centered>
    );
  }

  if (current.status === 'error') {
    return (
      <Centered title="Category">
        <Text style={styles.bigEmoji}>📡</Text>
        <Text style={styles.centeredHeading}>Couldn’t load this category</Text>
        <Text style={styles.centeredText}>{current.message}</Text>
        <Pressable
          style={({ pressed }) => [styles.primaryButton, pressed && styles.primaryPressed]}
          onPress={() => setAttempt((n) => n + 1)}
          accessibilityRole="button"
          accessibilityLabel="Try loading this category again">
          <Text style={styles.primaryText}>Try again</Text>
        </Pressable>
      </Centered>
    );
  }

  if (current.status === 'not-found') {
    return (
      <Centered title="Category">
        <Text style={styles.bigEmoji}>🔎</Text>
        <Text style={styles.centeredHeading}>Category not found</Text>
        <Text style={styles.centeredText}>
          No category exists with ID “{id ?? 'unknown'}”. It may have been removed, or the link is
          wrong.
        </Text>
        <Pressable
          style={({ pressed }) => [styles.primaryButton, pressed && styles.primaryPressed]}
          onPress={goBack}
          accessibilityRole="button"
          accessibilityLabel="Back to Home">
          <Text style={styles.primaryText}>Back to Home</Text>
        </Pressable>
      </Centered>
    );
  }

  const { category, products } = current;
  const gridCells: GridCell[] = products.map((product) => ({ key: product.id, product }));
  if (gridCells.length % 2 !== 0) {
    gridCells.push({ key: 'filler-cell', product: null }); // UI only, never counted as a product
  }
  const countLabel = `${products.length} ${products.length === 1 ? 'product' : 'products'}`;

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      <Stack.Screen options={{ title: category.name }} />
      <FlatList
        data={gridCells}
        keyExtractor={(cell) => cell.key}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={[
          styles.listContent,
          // room for the floating bar, so the last product can scroll clear of it
          { paddingBottom: insets.bottom + (totalItems > 0 ? FLOATING_CART_BAR_SPACE : 24) },
        ]}
        renderItem={({ item }) => (
          <View style={styles.cell}>
            {item.product ? <ProductCard product={item.product} /> : null}
          </View>
        )}
        ListHeaderComponent={
          <View style={styles.hero}>
            {/* decorative: the category name is right next to it, so screen readers skip it */}
            <Image
              source={{ uri: category.image }}
              style={styles.heroImage}
              resizeMode="cover"
              aria-hidden
            />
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
      {/* same reusable summary as Home; hidden while the cart is empty */}
      <FloatingCartBar />
    </SafeAreaView>
  );
}

// Full-screen centred message used by the loading, error, not-found and config states.
function Centered({ title, children }: { title: string; children: ReactNode }) {
  return (
    <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
      <Stack.Screen options={{ title }} />
      <View style={styles.centered}>{children}</View>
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
  centeredHeading: {
    fontSize: 24,
    fontWeight: '800',
    color: Brand.textDark,
    textAlign: 'center',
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
  primaryButton: {
    marginTop: 12,
    paddingVertical: 12,
    paddingHorizontal: 22,
    borderRadius: 12,
    backgroundColor: Brand.navy,
  },
  primaryPressed: {
    opacity: 0.85,
  },
  primaryText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
