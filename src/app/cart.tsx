import { useRouter } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import CartItemCard from '@/components/CartItemCard';
import { Brand } from '@/constants/theme';
import { useCart } from '@/context/CartContext';
import { confirmAction } from '@/utils/confirm-action';
import { formatItemCount, formatPrice } from '@/utils/format';

/**
 * /cart: everything in the shared basket, editable in one place.
 * The rows, the footer totals, the floating bar and every ProductCard all read the same
 * CartProvider state, so a change here is already true on the screen you go back to.
 * No Supabase request is needed: each CartItem carries the product it was added with.
 */
export default function CartScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { cartItems, totalItems, totalAmount, clearCart } = useCart();

  // Back to Home: pops the stack down to it, or opens it if /cart was opened directly.
  const startShopping = () => router.dismissTo('/');

  // Clearing is destructive, so it needs an explicit confirmation (Cancel changes nothing).
  const askToClearCart = () =>
    confirmAction({
      title: 'Clear cart?',
      message: `This removes all ${formatItemCount(totalItems)} from your cart.`,
      confirmLabel: 'Clear cart',
      onConfirm: clearCart,
    });

  // Empty: no list, no footer, no stale total. Just a friendly way back to the catalogue.
  if (cartItems.length === 0) {
    return (
      <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
        <View style={styles.empty}>
          <View style={styles.emptyIcon}>
            <Text style={styles.emptyEmoji}>🛍️</Text>
          </View>
          <Text style={styles.emptyTitle}>Your cart is empty</Text>
          <Text style={styles.emptyText}>
            Notebooks, snacks and late-night essentials are a few taps away.
          </Text>
          <Pressable
            style={({ pressed }) => [styles.primaryButton, pressed && styles.primaryPressed]}
            onPress={startShopping}
            accessibilityRole="button"
            accessibilityLabel="Start Shopping">
            <Text style={styles.primaryButtonText}>Start Shopping</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      <FlatList
        data={cartItems}
        // one row per product id, so a key never repeats and React keeps each row's identity
        keyExtractor={(item) => item.product.id}
        renderItem={({ item }) => <CartItemCard item={item} />}
        contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + 24 }]}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.headerText}>
              <Text style={styles.title}>Your Cart</Text>
              <Text style={styles.subtitle}>
                {formatItemCount(totalItems)} · {cartItems.length}{' '}
                {cartItems.length === 1 ? 'product' : 'products'}
              </Text>
            </View>
            <Pressable
              style={({ pressed }) => [styles.clearButton, pressed && styles.clearPressed]}
              onPress={askToClearCart}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Clear cart">
              <Text style={styles.clearText}>Clear cart</Text>
            </Pressable>
          </View>
        }
        ListFooterComponent={
          // Derived from the same cartItems as the rows: never a separately stored number.
          <View
            style={styles.totalCard}
            accessibilityLabel={`Cart total ${formatPrice(totalAmount)} for ${formatItemCount(totalItems)}`}>
            <View>
              <Text style={styles.totalLabel}>Cart Total</Text>
              <Text style={styles.totalUnits}>{formatItemCount(totalItems)}</Text>
            </View>
            <Text style={styles.totalAmount}>{formatPrice(totalAmount)}</Text>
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
    padding: 16,
    gap: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 4,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: Brand.textDark,
  },
  subtitle: {
    marginTop: 2,
    fontSize: 14,
    color: Brand.textMuted,
  },
  clearButton: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#F4C7C3',
    backgroundColor: Brand.card,
  },
  clearPressed: {
    backgroundColor: '#FDECEA',
  },
  clearText: {
    fontSize: 13,
    fontWeight: '700',
    color: Brand.danger,
  },
  totalCard: {
    marginTop: 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 16,
    backgroundColor: Brand.navy,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  totalUnits: {
    marginTop: 2,
    fontSize: 13,
    color: '#C9D3E8',
  },
  totalAmount: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyIcon: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: '#E4E9F4',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyEmoji: {
    fontSize: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: Brand.textDark,
  },
  emptyText: {
    marginTop: 6,
    fontSize: 15,
    lineHeight: 21,
    color: Brand.textMuted,
    textAlign: 'center',
  },
  primaryButton: {
    marginTop: 20,
    paddingVertical: 13,
    paddingHorizontal: 28,
    borderRadius: 12,
    backgroundColor: Brand.green,
  },
  primaryPressed: {
    backgroundColor: Brand.greenPressed,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
