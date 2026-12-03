export type NewsPost = {
  id: number;
  title: string;
  text: string;
  createdAt: string;
  author: {
    id: number;
    email: string;
  };
};
