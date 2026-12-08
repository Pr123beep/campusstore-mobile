import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import BillSummary from '@/components/BillSummary';
import CartItemCard from '@/components/CartItemCard';
import { Brand } from '@/constants/theme';
import { useCart } from '@/context/CartContext';
import { confirmAction } from '@/utils/confirm-action';
import { formatItemCount, formatPrice } from '@/utils/format';

// The cart comes from the shared CartProvider in the root layout: no Supabase fetch,
// no route params and no second provider. Back simply returns to the previous screen.
export default function CartScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { cartItems, totalItems, totalAmount, clearCart } = useCart();

  // Go back to Home if it is in the history; if /cart was opened directly, replace it with Home.
  const startShopping = () => router.dismissTo('/');

  const askToClearCart = () =>
    confirmAction({
      title: 'Clear cart?',
      message: `This removes all ${formatItemCount(totalItems)} from your cart.`,
      confirmLabel: 'Clear cart',
      onConfirm: clearCart,
    });

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      <Stack.Screen options={{ title: 'My Cart' }} />

      {cartItems.length === 0 ? (
        <View style={[styles.empty, { paddingBottom: insets.bottom + 24 }]}>
          <View style={styles.emptyIcon}>
            <Ionicons name="bag-handle-outline" size={44} color={Brand.navy} />
          </View>
          <Text style={styles.emptyTitle}>Your cart is empty</Text>
          <Text style={styles.emptyText}>
            Notebooks, snacks and late-night essentials are a few taps away.
          </Text>
          <Pressable
            style={({ pressed }) => [styles.primaryButton, pressed && styles.primaryPressed]}
            onPress={startShopping}
            accessibilityRole="button">
            <Text style={styles.primaryButtonText}>Start Shopping</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={cartItems}
          keyExtractor={(item) => item.product.id}
          renderItem={({ item }) => <CartItemCard item={item} />}
          contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + 24 }]}
          ListHeaderComponent={
            <View style={styles.header}>
              <View style={styles.headerText}>
                <Text style={styles.title}>Your Cart</Text>
                <Text style={styles.subtitle}>{formatItemCount(totalItems)} in your cart</Text>
              </View>
              <Pressable
                style={({ pressed }) => [styles.clearButton, pressed && styles.clearPressed]}
                onPress={askToClearCart}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Clear cart">
                <Ionicons name="trash-outline" size={16} color={Brand.danger} />
                <Text style={styles.clearText}>Clear cart</Text>
              </Pressable>
            </View>
          }
          ListFooterComponent={
            <View style={styles.footer}>
              <View style={styles.totalCard}>
                <View>
                  <Text style={styles.totalLabel}>Cart Total</Text>
                  <Text style={styles.totalUnits}>{formatItemCount(totalItems)}</Text>
                </View>
                <Text style={styles.totalAmount}>{formatPrice(totalAmount)}</Text>
              </View>

              <BillSummary itemCount={totalItems} itemSubtotal={totalAmount} />
            </View>
          }
        />
      )}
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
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
  footer: {
    marginTop: 4,
    gap: 12,
  },
  totalCard: {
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
