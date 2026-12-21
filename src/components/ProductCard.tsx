import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { Brand } from '@/constants/theme';
import type { Product } from '@/data/products';

type ProductCardProps = {
  product: Product;
  // Typed callback: the card only reports which product was added; the screen decides what happens.
  onAdd: (product: Product) => void;
};

export default function ProductCard({ product, onAdd }: ProductCardProps) {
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
        {/* price is a number in the data; the currency sign is added only here, in the UI */}
        <Text style={styles.price}>₹{product.price}</Text>
        <Pressable
          style={({ pressed }) => [styles.addButton, pressed && styles.addPressed]}
          onPress={() => onAdd(product)}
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
    marginBottom: 12,
    fontSize: 12,
    color: Brand.textMuted,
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
