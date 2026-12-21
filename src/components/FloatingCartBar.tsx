import { useRouter } from 'expo-router';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomTabInset, Brand } from '@/constants/theme';
import { useCart } from '@/context/CartContext';
import { formatItemCount, formatPrice } from '@/utils/format';

const BAR_HEIGHT = 64;
const BAR_GAP = 12; // space between the bar and whatever is below it
// Height of the tab bar the bar must sit above on Home. On web the CampusStore tab bar is drawn
// by app-tabs.web.tsx (absolute, bottom 0); native tabs use the template's BottomTabInset.
const TAB_BAR_SPACE = Platform.OS === 'web' ? 76 : BottomTabInset;

/**
 * Extra bottom padding a scrolling list needs while the bar is visible, so its last row can
 * scroll clear of the bar instead of hiding behind it.
 */
export const FLOATING_CART_BAR_SPACE = BAR_HEIGHT + BAR_GAP + 16;

type FloatingCartBarProps = {
  /** true on tab screens (Home): float above the tab bar instead of the screen edge. */
  aboveTabBar?: boolean;
};

/**
 * Live cart summary pinned to the bottom of the screen. It keeps no cart state: count and
 * amount come straight from useCart (derived totals), so it updates the moment any screen
 * changes the basket. Render it as a sibling of the list, not as a list row.
 */
export default function FloatingCartBar({ aboveTabBar = false }: FloatingCartBarProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { totalItems, totalAmount } = useCart();

  // Nothing to summarise: the bar is not rendered at all.
  if (totalItems === 0) {
    return null;
  }

  const itemLabel = formatItemCount(totalItems);
  const amountLabel = formatPrice(totalAmount);
  const bottom = insets.bottom + BAR_GAP + (aboveTabBar ? TAB_BAR_SPACE : 0);

  return (
    <Pressable
      onPress={() => router.push('/cart')}
      style={({ pressed }) => [styles.bar, { bottom }, pressed && styles.barPressed]}
      accessibilityRole="button"
      accessibilityLabel={`View cart, ${itemLabel}, ${amountLabel}`}>
      <View style={styles.summary}>
        <View style={styles.iconCircle}>
          <Text style={styles.icon}>🛍️</Text>
        </View>
        <View>
          <Text style={styles.itemCount}>{itemLabel}</Text>
          <Text style={styles.amount}>{amountLabel}</Text>
        </View>
      </View>

      <View style={styles.viewCart}>
        <Text style={styles.viewCartText}>View Cart</Text>
        <Text style={styles.chevron}>›</Text>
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
  icon: {
    fontSize: 18,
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
    gap: 4,
  },
  viewCartText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  chevron: {
    fontSize: 22,
    lineHeight: 22,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
