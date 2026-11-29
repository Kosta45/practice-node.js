export type NewsPost = {
  id: number;
  title: string;
  text: string;
  createDate: string;
  author: {
    id: number;
    email: string;
  };
};
