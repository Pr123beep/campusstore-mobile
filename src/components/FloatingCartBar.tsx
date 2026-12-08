import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Brand } from '@/constants/theme';
import { useCart } from '@/context/CartContext';
import { formatItemCount, formatPrice } from '@/utils/format';

const BAR_HEIGHT = 64;
const BAR_GAP = 12; // space between the bar and the bottom safe area

/**
 * Bottom padding a scrolling list needs while the bar is visible (on top of the safe-area inset),
 * so its last row can scroll clear of the bar.
 */
export const FLOATING_CART_BAR_SPACE = BAR_HEIGHT + BAR_GAP + 16;

/**
 * Live cart summary pinned to the bottom of the screen. It has no cart state of its own:
 * the totals come straight from useCart, so it updates as soon as any product is added
 * or removed, in any category. Render it as a sibling of the list, not as a list row.
 */
export default function FloatingCartBar() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { totalItems, totalAmount } = useCart();

  // Hidden completely while the cart is empty.
  if (totalItems === 0) {
    return null;
  }

  const itemLabel = formatItemCount(totalItems);
  const amountLabel = formatPrice(totalAmount);

  return (
    <Pressable
      onPress={() => router.push('/cart')}
      style={({ pressed }) => [
        styles.bar,
        { bottom: insets.bottom + BAR_GAP },
        pressed && styles.barPressed,
      ]}
      accessibilityRole="button"
      accessibilityLabel={`View cart, ${itemLabel}, ${amountLabel}`}>
      <View style={styles.summary}>
        <View style={styles.iconCircle}>
          <Ionicons name="bag-handle" size={20} color="#FFFFFF" />
        </View>
        <View>
          <Text style={styles.itemCount}>{itemLabel}</Text>
          <Text style={styles.amount}>{amountLabel}</Text>
        </View>
      </View>

      <View style={styles.viewCart}>
        <Text style={styles.viewCartText}>View Cart</Text>
        <Ionicons name="chevron-forward" size={18} color="#FFFFFF" />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 10,
    minHeight: BAR_HEIGHT,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
    backgroundColor: Brand.green,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    boxShadow: '0px 8px 20px rgba(15, 23, 42, 0.25)',
  },
  barPressed: {
    backgroundColor: Brand.greenPressed,
  },
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemCount: {
    fontSize: 13,
    fontWeight: '600',
    color: '#DCFCE7',
  },
  amount: {
    marginTop: 1,
    fontSize: 17,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  viewCart: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  viewCartText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
