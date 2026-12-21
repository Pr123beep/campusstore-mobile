// The product model and the local campus catalogue (Assignment 4).
// categoryId links each product to Category.id (one category has many products).
// price is a plain number in rupees; the UI adds the ₹ sign. quantity is the pack size text.
export type Product = {
  id: string;
  categoryId: string;
  name: string;
  price: number;
  quantity: string;
  image: string;
};

// Every categoryId refers to a real Category.id in categories.ts.
// Photos: Unsplash (free licence), square-cropped by Unsplash's image CDN.
export const products: Product[] = [
  // Stationery (7: an odd count, and long enough to scroll)
  {
    id: '1',
    categoryId: '1',
    name: 'Spiral Notebook',
    quantity: 'A4 · 172 pages, ruled',
    price: 85,
    image: 'https://images.unsplash.com/photo-1612367980327-7454a7276aa7?w=400&h=400&fit=crop&q=80',
  },
  {
    id: '2',
    categoryId: '1',
    name: 'Gel Pens',
    quantity: 'Pack of 10 · assorted colours',
    price: 99,
    image: 'https://images.unsplash.com/photo-1774878520736-6cacbcce1b7b?w=400&h=400&fit=crop&q=80',
  },
  {
    id: '3',
    categoryId: '1',
    name: 'Neon Highlighters',
    quantity: 'Set of 5',
    price: 120,
    image: 'https://images.unsplash.com/photo-1771868035704-4f0235c9083a?w=400&h=400&fit=crop&q=80',
  },
  {
    id: '4',
    categoryId: '1',
    name: 'Sticky Notes',
    quantity: '3 × 3 in · 100 sheets',
    price: 45,
    image: 'https://images.unsplash.com/photo-1553044020-8c90843adf96?w=400&h=400&fit=crop&q=80',
  },
  {
    id: '5',
    categoryId: '1',
    name: 'Geometry Set',
    quantity: 'Ruler, set square & protractor',
    price: 150,
    image: 'https://images.unsplash.com/photo-1645830887841-2542fa41378e?w=400&h=400&fit=crop&q=80',
  },
  {
    id: '6',
    categoryId: '1',
    name: 'Colour Pencils',
    quantity: 'Pack of 12',
    price: 60,
    image: 'https://images.unsplash.com/photo-1785064630085-1f47a25f181e?w=400&h=400&fit=crop&q=80',
  },
  {
    id: '7',
    categoryId: '1',
    name: 'Coloured A4 Sheets',
    quantity: 'Pack of 50 · 5 colours',
    price: 75,
    image: 'https://images.unsplash.com/photo-1562240020-ce31ccb0fa7d?w=400&h=400&fit=crop&q=80',
  },

  // Snacks & Drinks (5)
  {
    id: '8',
    categoryId: '2',
    name: 'Salted Potato Chips',
    quantity: '52 g',
    price: 20,
    image: 'https://images.unsplash.com/photo-1641693148759-843d17ceac24?w=400&h=400&fit=crop&q=80',
  },
  {
    id: '9',
    categoryId: '2',
    name: 'Masala Instant Noodles',
    quantity: 'Pack of 4 · 280 g',
    price: 56,
    image: 'https://images.unsplash.com/photo-1664337873053-840ea51d271d?w=400&h=400&fit=crop&q=80',
  },
  {
    id: '10',
    categoryId: '2',
    name: 'Dark Chocolate Bar',
    quantity: '100 g',
    price: 99,
    image: 'https://images.unsplash.com/photo-1623660053975-cf75a8be0908?w=400&h=400&fit=crop&q=80',
  },
  {
    id: '11',
    categoryId: '2',
    name: 'Choco Chip Cookies',
    quantity: '150 g',
    price: 40,
    image: 'https://images.unsplash.com/photo-1634188023615-7e08901193b6?w=400&h=400&fit=crop&q=80',
  },
  {
    id: '12',
    categoryId: '2',
    name: 'Iced Cold Coffee',
    quantity: '200 ml bottle',
    price: 45,
    image: 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=400&h=400&fit=crop&q=80',
  },

  // Study Gear (4)
  {
    id: '13',
    categoryId: '3',
    name: 'Scientific Calculator',
    quantity: '240 functions · 2-line display',
    price: 649,
    image: 'https://images.unsplash.com/photo-1574607383077-47ddc2dc51c4?w=400&h=400&fit=crop&q=80',
  },
  {
    id: '14',
    categoryId: '3',
    name: 'Wired Earphones',
    quantity: 'In-ear · with mic · 1.2 m',
    price: 299,
    image: 'https://images.unsplash.com/photo-1742570922875-e5a60e950307?w=400&h=400&fit=crop&q=80',
  },
  {
    id: '15',
    categoryId: '3',
    name: 'USB Pen Drive',
    quantity: '64 GB · USB 3.0',
    price: 449,
    image: 'https://images.unsplash.com/photo-1587145820098-23e484e69816?w=400&h=400&fit=crop&q=80',
  },
  {
    id: '16',
    categoryId: '3',
    name: 'Wireless Mouse',
    quantity: '2.4 GHz · AA battery',
    price: 549,
    image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400&h=400&fit=crop&q=80',
  },

  // Bottles & Flasks (3)
  {
    id: '17',
    categoryId: '4',
    name: 'Steel Water Bottle',
    quantity: '1 litre · leak-proof',
    price: 399,
    image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400&h=400&fit=crop&q=80',
  },
  {
    id: '18',
    categoryId: '4',
    name: 'Insulated Flask',
    quantity: '500 ml · hot or cold for 12 h',
    price: 649,
    image: 'https://images.unsplash.com/photo-1591345299642-13726d9c80c1?w=400&h=400&fit=crop&q=80',
  },
  {
    id: '19',
    categoryId: '4',
    name: 'Aluminium Sports Bottle',
    quantity: '750 ml · with clip',
    price: 249,
    image: 'https://images.unsplash.com/photo-1664714628878-9d2aa898b9e3?w=400&h=400&fit=crop&q=80',
  },

  // Room Essentials (4)
  {
    id: '20',
    categoryId: '5',
    name: 'Study Desk Lamp',
    quantity: 'Adjustable · LED bulb included',
    price: 799,
    image: 'https://images.unsplash.com/photo-1542728928-1413d1894ed1?w=400&h=400&fit=crop&q=80',
  },
  {
    id: '21',
    categoryId: '5',
    name: 'Extension Board',
    quantity: '4 sockets · 2 m cord',
    price: 449,
    image: 'https://images.unsplash.com/photo-1581558775369-0fe7925f0035?w=400&h=400&fit=crop&q=80',
  },
  {
    id: '22',
    categoryId: '5',
    name: 'Ceramic Coffee Mug',
    quantity: '350 ml',
    price: 149,
    image: 'https://images.unsplash.com/photo-1616241673111-508b4662c707?w=400&h=400&fit=crop&q=80',
  },
  {
    id: '23',
    categoryId: '5',
    name: 'Laundry Basket',
    quantity: '40 L · with handles',
    price: 299,
    image: 'https://images.unsplash.com/photo-1582735689369-4fe89db7114c?w=400&h=400&fit=crop&q=80',
  },
];
