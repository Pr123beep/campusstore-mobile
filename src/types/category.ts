/** A catalogue category as the app uses it. id is a string even though the database id is a number. */
export type Category = {
  id: string;
  name: string;
  image: string;
};
