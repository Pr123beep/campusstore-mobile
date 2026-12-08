import { Image, StyleSheet, Text, View } from 'react-native';

import QuantitySelector from '@/components/QuantitySelector';
import { Brand } from '@/constants/theme';
import type { Product } from '@/types/product';
import { formatUnitPrice } from '@/utils/format';

type ProductCardProps = {
  product: Product;
};

// No onAdd prop: the ADD / − count + control talks to the shared cart (useCart) itself.
export default function ProductCard({ product }: ProductCardProps) {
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

      <Text style={styles.pack} numberOfLines={1}>
        {product.quantity}
      </Text>

      <View style={styles.bottomRow}>
        <Text style={styles.price}>{formatUnitPrice(product.price)}</Text>
        <QuantitySelector product={product} />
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
    marginBottom: 12,
    fontSize: 12,
    color: Brand.textMuted,
  },
  bottomRow: {
    marginTop: 'auto',
    flexDirection: 'row',
    flexWrap: 'wrap', // on very narrow phones the selector drops below the price
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
  },
  price: {
    fontSize: 16,
    fontWeight: '800',
    color: Brand.textDark,
  },
});
