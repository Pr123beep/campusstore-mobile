import type { Product } from './product';

export type CartItem = {
  product: Product;
  count: number; // number of packs selected, always 1 or more
};
