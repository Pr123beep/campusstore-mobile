import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Brand } from '@/constants/theme';
import { useCart } from '@/context/CartContext';
import type { Product } from '@/types/product';

type QuantitySelectorProps = {
  product: Product;
};

/**
 * ADD button that becomes − count + once the product is in the cart.
 * The count comes straight from the shared cart (getProductCount), never from local state, so
 * every screen showing this product agrees. The buttons only report "one more" / "one less";
 * the provider applies them with functional updates, so fast repeated taps are never lost.
 */
export default function QuantitySelector({ product }: QuantitySelectorProps) {
  const { addToCart, decrementQuantity, getProductCount } = useCart();
  const count = getProductCount(product.id);

  if (count === 0) {
    return (
      <Pressable
        style={({ pressed }) => [styles.control, styles.addButton, pressed && styles.addPressed]}
        onPress={() => addToCart(product)}
        accessibilityRole="button"
        accessibilityLabel={`Add ${product.name} to cart`}>
        <Text style={styles.addText}>ADD</Text>
      </Pressable>
    );
  }

  return (
    <View style={[styles.control, styles.stepper]}>
      <Pressable
        style={({ pressed }) => [styles.stepButton, pressed && styles.stepPressed]}
        onPress={() => decrementQuantity(product.id)}
        hitSlop={6}
        accessibilityRole="button"
        accessibilityLabel={`Decrease ${product.name} quantity`}>
        <Text style={styles.stepText}>−</Text>
      </Pressable>

      <Text style={styles.countText} accessibilityLabel={`${count} ${product.name} in cart`}>
        {count}
      </Text>

      <Pressable
        style={({ pressed }) => [styles.stepButton, pressed && styles.stepPressed]}
        onPress={() => addToCart(product)}
        hitSlop={6}
        accessibilityRole="button"
        accessibilityLabel={`Increase ${product.name} quantity`}>
        <Text style={styles.stepText}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  // ADD and the stepper share one size so the card layout doesn't jump when ADD is tapped.
  control: {
    width: 84,
    height: 34,
    borderRadius: 8,
  },
  addButton: {
    borderWidth: 1.5,
    borderColor: Brand.green,
    backgroundColor: Brand.greenTint,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addPressed: {
    backgroundColor: '#D3EEDC',
  },
  addText: {
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.5,
    color: Brand.green,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Brand.green,
    overflow: 'hidden',
  },
  stepButton: {
    width: 28,
    alignSelf: 'stretch',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepPressed: {
    backgroundColor: Brand.greenPressed,
  },
  stepText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  countText: {
    minWidth: 20,
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
  },
});
