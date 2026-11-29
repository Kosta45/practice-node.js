// import fileDB from "../fileDB/fileDB.js";

// import type {
//   NewPost,
//   CreateNewPost,
//   UpdateNewPost,
// } from "../fileDB/interfaces/NewPost.js";

// type PaginationParams = {
//   page: number;
//   size: number;
// };

// const newsPostSchema = {
//   id: String,
//   title: String,
//   text: String,
//   genre: String,
//   isPrivate: Boolean,
//   createDate: Date,
// };

// fileDB.registerSchema("newspost", newsPostSchema);

// const newsTablePosts = fileDB.getTable<NewPost>("newspost");

// class NewspostsRepository {
//   getAll(params: PaginationParams): NewPost[] {
//     const posts = newsTablePosts.getAll();

//     const start = params.page * params.size;
//     const end = start + params.size;

//     return posts.slice(start, end);
//   }

//   getById(id: string) {
//     return newsTablePosts.getById(id);
//   }

//   create(data: CreateNewPost) {
//     return newsTablePosts.create(data);
//   }

//   update(id: string, data: UpdateNewPost) {
//     return newsTablePosts.update(id, data);
//   }

//   delete(id: string) {
//     return newsTablePosts.delete(id);
//   }
// }

// export default new NewspostsRepository();

import AppDataSource from "./db/data-source.js";
import { Newspost } from "./db/database/Newspost.js";
import { User } from "./db/database/User.js";
import { type NewsGenre } from "./db/database/Newspost.js";

type PaginationParams = {
  page: number;
  size: number;
};

type CreateNewPost = {
  title: string;
  text: string;
  genre: NewsGenre;
  isPrivate: boolean;
};

type UpdateNewPost = Partial<CreateNewPost>;

class NewspostsRepository {
  private newspostRepository = AppDataSource.getRepository(Newspost);
  private userRepository = AppDataSource.getRepository(User);

  async getAll(params: PaginationParams) {
    return this.newspostRepository
      .createQueryBuilder("newspost")
      .leftJoin("newspost.author", "author")
      .addSelect(["author.id", "author.email"])
      .skip(params.page * params.size)
      .take(params.size)
      .getMany();
  }

  async getById(id: number) {
    return this.newspostRepository
      .createQueryBuilder("newspost")
      .leftJoin("newspost.author", "author")
      .addSelect(["author.id", "author.email"])
      .where("newspost.id = :id", { id })
      .getOne();
  }

  async create(data: CreateNewPost, userId: number) {
    const user = await this.userRepository.findOneBy({
      id: userId,
    });

    if (!user) {
      throw new Error("Author not found");
    }

    const newspost = this.newspostRepository.create({
      title: data.title,
      text: data.text,
      genre: data.genre,
      isPrivate: data.isPrivate,
      author: user,
    });

    const savedNewspost = await this.newspostRepository.save(newspost);

    return this.getById(savedNewspost.id);
  }

  async update(id: number, data: UpdateNewPost) {
    const result = await this.newspostRepository.update(id, data);

    if (result.affected === 0) {
      return null;
    }

    return this.getById(id);
  }

  async delete(id: number) {
    const newspost = await this.getById(id);

    if (!newspost) {
      return null;
    }

    await this.newspostRepository.delete(id);

    return newspost;
  }
}

export default new NewspostsRepository();
