export type Product = {
  id: string;
  name: string;
  image: string;
  category_id: string; // matches Category.id
  quantity: string; // packaging description, e.g. "A4 · 172 pages" (not the number of packs in the cart)
  price: number; // unit price in ₹; the currency symbol is added in the UI
};
