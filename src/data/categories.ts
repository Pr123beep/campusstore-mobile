// The category model and the local campus catalogue (Assignment 2).
// IDs are strings, the shape a route parameter will have once categories open their own screen.
export type Category = {
  id: string;
  name: string;
  image: string;
};

// Photos: Unsplash (free licence), square-cropped by Unsplash's image CDN.
export const categories: Category[] = [
  {
    id: '1',
    name: 'Stationery',
    image: 'https://images.unsplash.com/photo-1654931800100-2ecf6eee7c64?w=300&h=300&fit=crop&q=80',
  },
  {
    id: '2',
    name: 'Snacks & Drinks',
    image: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?w=300&h=300&fit=crop&q=80',
  },
  {
    id: '3',
    name: 'Study Gear',
    image: 'https://images.unsplash.com/photo-1764096534662-a194a348c4a0?w=300&h=300&fit=crop&q=80',
  },
  {
    id: '4',
    name: 'Bottles & Flasks',
    image: 'https://images.unsplash.com/photo-1625708458528-802ec79b1ed8?w=300&h=300&fit=crop&q=80',
  },
  {
    id: '5',
    name: 'Room Essentials',
    image: 'https://images.unsplash.com/photo-1632119289059-793dd347950f?w=300&h=300&fit=crop&q=80',
  },
];
