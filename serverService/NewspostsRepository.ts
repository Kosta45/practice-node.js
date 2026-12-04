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
    // const posts = await this.newspostRepository
    //   .createQueryBuilder("newspost")
    //   .leftJoin(User, "author", `"author"."id" = "newspost"."authorId"`)
    //   .addSelect(["author.id", "author.email"])
    //   .orderBy(`newspost.createdAt`, "DESC")
    //   .addOrderBy("newspost.id", "DESC")
    //   .skip(params.page * params.size)
    //   .take(params.size)
    //   .getMany();

    // console.log(posts[0]);

    const posts = await AppDataSource.query(
      `
    SELECT
      n.id,
      n."header" AS title,
      n.text,
      n."createdAt",
      n.genre,
      n."isPrivate",
      n.deleted,
      json_build_object(
        'id', u.id,
        'email', u.email
      ) AS author
    FROM "newsPosts" n
    LEFT JOIN "users" u ON u.id = n."authorId"
    ORDER BY n."createdAt" DESC, n.id DESC
    LIMIT $1 OFFSET $2
    `,
      [params.size, params.page * params.size],
    );

    return posts;
  }

  async getById(id: number) {
    const post = await this.newspostRepository
      .createQueryBuilder("newspost")
      .leftJoin("newspost.author", "author")
      .addSelect(["author.id", "author.email"])
      .where("newspost.id = :id", { id })
      .getOne();

    console.log("POST FROM DATABASE:", post);

    return post;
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
