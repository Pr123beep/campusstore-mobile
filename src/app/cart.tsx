import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Brand } from '@/constants/theme';
import { useCart } from '@/context/CartContext';
import { formatItemCount, formatPrice } from '@/utils/format';

/**
 * A13 placeholder for /cart: proves that View Cart navigates here and that Back keeps the basket.
 * The full cart list (rows, line totals, remove, clear) replaces this screen in A14.
 */
export default function CartScreen() {
  const router = useRouter();
  const { totalItems, totalAmount, cartItems } = useCart();
  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const summary = `${formatItemCount(totalItems)} · ${formatPrice(totalAmount)}`;

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
      <View style={styles.centered}>
        <Text style={styles.emoji}>🛍️</Text>
        <Text style={styles.heading}>Your cart</Text>
        <Text
          style={styles.summary}
          accessibilityLabel={`Cart summary: ${summary}, ${cartItems.length} rows`}>
          {summary}
        </Text>
        <Text style={styles.note}>
          The full cart screen is coming next. Go back to keep shopping: your basket stays as it is.
        </Text>
        <Pressable
          style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
          onPress={goBack}
          accessibilityRole="button"
          accessibilityLabel="Continue shopping">
          <Text style={styles.buttonText}>Continue shopping</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Brand.pageBackground,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    gap: 8,
  },
  emoji: {
    fontSize: 44,
  },
  heading: {
    fontSize: 24,
    fontWeight: '800',
    color: Brand.textDark,
  },
  summary: {
    fontSize: 18,
    fontWeight: '700',
    color: Brand.green,
  },
  note: {
    fontSize: 15,
    lineHeight: 21,
    color: Brand.textMuted,
    textAlign: 'center',
  },
  button: {
    marginTop: 12,
    paddingVertical: 12,
    paddingHorizontal: 22,
    borderRadius: 12,
    backgroundColor: Brand.navy,
  },
  buttonPressed: {
    opacity: 0.85,
  },
  buttonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
