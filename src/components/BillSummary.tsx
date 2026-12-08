import { StyleSheet, Text, View } from 'react-native';

import { Brand } from '@/constants/theme';
import { formatItemCount, formatPrice, formatUnitPrice } from '@/utils/format';

// Illustrative charges only: CampusStore has no checkout or payments.
const HOSTEL_DELIVERY_FEE = 20;
const FREE_DELIVERY_FROM = 299;
const HANDLING_CHARGE = 5;

type BillSummaryProps = {
  itemCount: number;
  itemSubtotal: number;
};

/**
 * Bill breakdown under the cart. The item subtotal is the cart total from useCart; the
 * estimated total adds illustrative fees on top and is labelled separately so the two
 * are never confused.
 */
export default function BillSummary({ itemCount, itemSubtotal }: BillSummaryProps) {
  const deliveryFee = itemSubtotal >= FREE_DELIVERY_FROM ? 0 : HOSTEL_DELIVERY_FEE;
  const estimatedTotal = itemSubtotal + deliveryFee + HANDLING_CHARGE;

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Bill summary</Text>

      <BillRow label={`Item subtotal (${formatItemCount(itemCount)})`} value={formatPrice(itemSubtotal)} />
      <BillRow
        label="Hostel delivery fee*"
        value={deliveryFee === 0 ? 'FREE' : formatPrice(deliveryFee)}
        note={
          deliveryFee === 0
            ? undefined
            : `Free on item subtotals of ${formatUnitPrice(FREE_DELIVERY_FROM)} or more`
        }
      />
      <BillRow label="Handling charge*" value={formatPrice(HANDLING_CHARGE)} />

      <View style={styles.divider} />

      <BillRow label="Estimated total" value={formatPrice(estimatedTotal)} strong />

      <Text style={styles.disclaimer}>
        *Illustrative charges only. CampusStore doesn&apos;t take orders or payments yet.
      </Text>
    </View>
  );
}

type BillRowProps = {
  label: string;
  value: string;
  note?: string;
  strong?: boolean;
};

function BillRow({ label, value, note, strong = false }: BillRowProps) {
  return (
    <View style={styles.row}>
      <View style={styles.labelBox}>
        <Text style={[styles.label, strong && styles.strongText]}>{label}</Text>
        {note ? <Text style={styles.note}>{note}</Text> : null}
      </View>
      <Text style={[styles.value, strong && styles.strongText]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 16,
    gap: 10,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Brand.border,
    backgroundColor: Brand.card,
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    color: Brand.textDark,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  labelBox: {
    flex: 1,
  },
  label: {
    fontSize: 14,
    color: Brand.textMuted,
  },
  note: {
    marginTop: 2,
    fontSize: 12,
    color: Brand.green,
  },
  value: {
    fontSize: 14,
    fontWeight: '600',
    color: Brand.textDark,
  },
  strongText: {
    fontSize: 16,
    fontWeight: '800',
    color: Brand.textDark,
  },
  divider: {
    height: 1,
    backgroundColor: Brand.border,
  },
  disclaimer: {
    fontSize: 12,
    lineHeight: 17,
    color: Brand.textSubtle,
  },
});
