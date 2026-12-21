import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { Brand } from '@/constants/theme';
import { useCart } from '@/context/CartContext';
import type { Product } from '@/types/product';

type ProductCardProps = {
  product: Product;
};

// The card talks to the shared cart itself, so every screen that shows a ProductCard adds to the
// same basket and shows the same count. It keeps no count of its own.
export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart, getProductCount } = useCart();
  const inCart = getProductCount(product.id);

  return (
    <View style={styles.card}>
      <View style={styles.imageBox}>
        <Image
          source={{ uri: product.image }}
          style={styles.image}
          resizeMode="cover"
          accessibilityLabel={product.name}
        />
      </View>

      <Text style={styles.name} numberOfLines={2}>
        {product.name}
      </Text>

      {/* package size ("A5 · 100 pages"), which is NOT the number of units in the cart */}
      <Text style={styles.pack} numberOfLines={1}>
        {product.quantity}
      </Text>

      {/* A11 testing aid: this product's count, read from the shared cart */}
      <Text style={styles.inCart} accessibilityLabel={`${inCart} of ${product.name} in cart`}>
        {inCart > 0 ? `In cart: ${inCart}` : ' '}
      </Text>

      <View style={styles.bottomRow}>
        {/* price is a number in the data; the currency sign is added only here, in the UI */}
        <Text style={styles.price}>₹{product.price}</Text>
        <Pressable
          style={({ pressed }) => [styles.addButton, pressed && styles.addPressed]}
          onPress={() => addToCart(product)}
          accessibilityRole="button"
          accessibilityLabel={`Add ${product.name}`}>
          <Text style={styles.addText}>ADD</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Brand.border,
    backgroundColor: Brand.card,
  },
  imageBox: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 12,
    backgroundColor: Brand.imageBackground,
    overflow: 'hidden',
    marginBottom: 10,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  name: {
    minHeight: 40, // two lines, so prices line up across a row
    fontSize: 15,
    fontWeight: '700',
    color: Brand.textDark,
  },
  pack: {
    marginTop: 4,
    fontSize: 12,
    color: Brand.textMuted,
  },
  inCart: {
    marginTop: 2,
    marginBottom: 8,
    fontSize: 12,
    fontWeight: '700',
    color: Brand.green,
  },
  bottomRow: {
    marginTop: 'auto',
    flexDirection: 'row',
    flexWrap: 'wrap', // on very narrow phones the button drops below the price
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
  },
  price: {
    fontSize: 16,
    fontWeight: '800',
    color: Brand.textDark,
  },
  addButton: {
    width: 84,
    height: 34,
    borderRadius: 8,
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
});
