import { StyleSheet, Text, View } from 'react-native';

import { Brand } from '@/constants/theme';
import { useCart } from '@/context/CartContext';

/**
 * TEMPORARY (A11 testing aid, replaced by the floating cart bar later).
 * Shows what the shared cart holds right now, read straight from the context, so a tester can see
 * that a product added in one category is still there on Home and in other categories.
 */
export default function CartTestCount() {
  const { cartItems } = useCart();
  const units = cartItems.reduce((sum, item) => sum + item.count, 0);
  const rows = cartItems.length;
  const unitWord = units === 1 ? 'unit' : 'units';
  const rowWord = rows === 1 ? 'row' : 'rows';

  return (
    <View style={styles.pill} accessibilityLiveRegion="polite">
      <Text style={styles.text} accessibilityLabel={`Cart test count: ${units} ${unitWord} in ${rows} ${rowWord}`}>
        🛒 Cart (test count): {units} {unitWord} · {rows} {rowWord}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'flex-start',
    marginTop: 10,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: Brand.orange,
    backgroundColor: '#FFF7ED',
  },
  text: {
    fontSize: 13,
    fontWeight: '700',
    color: Brand.textDark,
  },
});
