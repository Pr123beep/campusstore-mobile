/**
 * A catalogue product as the app uses it, after normalising the database row:
 * id and category_id are strings (route params are strings), price is a number in rupees,
 * quantity is the pack-size text ("750 ml · with clip").
 */
export type Product = {
  id: string;
  name: string;
  image: string;
  category_id: string;
  quantity: string;
  price: number;
};
