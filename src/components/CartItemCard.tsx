import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import QuantitySelector from '@/components/QuantitySelector';
import { Brand } from '@/constants/theme';
import { useCart } from '@/context/CartContext';
import type { CartItem } from '@/types/cart';
import { formatPrice, formatUnitPrice } from '@/utils/format';

type CartItemCardProps = {
  item: CartItem;
};

/**
 * One cart row: image, name, pack size, unit price × count and the line total.
 * It only displays the CartItem it is given; every change goes through the provider
 * (QuantitySelector for + / −, removeFromCart for Remove), so no removal logic lives here.
 */
export default function CartItemCard({ item }: CartItemCardProps) {
  const { removeFromCart } = useCart();
  const { product, count } = item;

  // product.quantity is the pack size ("500 ml"); count is how many packs are in the cart.
  const lineTotal = product.price * count;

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

      <View style={styles.details}>
        <View style={styles.titleRow}>
          <Text style={styles.name} numberOfLines={2}>
            {product.name}
          </Text>
          <Text style={styles.lineTotal} accessibilityLabel={`${product.name} line total ${formatPrice(lineTotal)}`}>
            {formatPrice(lineTotal)}
          </Text>
        </View>

        <Text style={styles.pack}>{product.quantity}</Text>
        <Text style={styles.unitMath} accessibilityLabel={`${formatUnitPrice(product.price)} each, ${count} selected`}>
          {formatUnitPrice(product.price)} each × {count}
        </Text>

        <View style={styles.actionsRow}>
          <QuantitySelector product={product} />

          <Pressable
            style={({ pressed }) => [styles.removeButton, pressed && styles.removePressed]}
            onPress={() => removeFromCart(product.id)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={`Remove ${product.name} from cart`}>
            <Text style={styles.removeText}>✕ Remove</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: 12,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Brand.border,
    backgroundColor: Brand.card,
  },
  imageBox: {
    width: 76,
    height: 76,
    borderRadius: 12,
    backgroundColor: Brand.imageBackground,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  details: {
    flex: 1,
    minWidth: 0,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  name: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    color: Brand.textDark,
  },
  lineTotal: {
    fontSize: 15,
    fontWeight: '800',
    color: Brand.textDark,
  },
  pack: {
    marginTop: 2,
    fontSize: 12,
    color: Brand.textMuted,
  },
  unitMath: {
    marginTop: 2,
    fontSize: 13,
    fontWeight: '600',
    color: Brand.textMuted,
  },
  actionsRow: {
    marginTop: 10,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  removeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  removePressed: {
    backgroundColor: '#FDECEA',
  },
  removeText: {
    fontSize: 13,
    fontWeight: '700',
    color: Brand.danger,
  },
});
