import NewspostsRepository from "../NewspostsRepository.js";
import newspostValidator from "../validator/newspostValidator.js";
import { ValidatorError } from "../errors/ValidatorError.js";
import { NewspostsServiceError } from "../errors/NewspostsServiceError.js";
import { type NewsGenre } from "../db/database/Newspost.js";
import NotificationService from "../services/NotificationService.js";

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

class NewspostsService {
  async getAll(params: PaginationParams) {
    try {
      return await NewspostsRepository.getAll(params);
    } catch (err) {
      console.log(err);
      throw new NewspostsServiceError("Failed to get newsposts");
    }
  }

  async getById(id: number) {
    try {
      return await NewspostsRepository.getById(id);
    } catch (err) {
      console.log(err);
      throw new NewspostsServiceError("Failed to get newspost by ID");
    }
  }

  async create(data: CreateNewPost, userId: number) {
    try {
      const isValid = newspostValidator.create(data);

      if (!isValid) {
        throw new ValidatorError("Invalid newspost data");
      }

      const newPost = await NewspostsRepository.create(data, userId);

      try {
        if (!newPost) {
          throw new NewspostsServiceError(
            "Failed to retrieve created newspost",
          );
        }

        await NotificationService.notifyNewPost(newPost);
      } catch (error) {
        console.error("Failed to send notifications:", error);
      }

      return newPost;
    } catch (err) {
      if (
        err instanceof ValidatorError ||
        err instanceof NewspostsServiceError
      ) {
        throw err;
      }

      throw new NewspostsServiceError("Failed to create newspost");
    }
  }

  async update(id: number, data: UpdateNewPost) {
    try {
      const isValid = newspostValidator.update(data);

      if (!isValid) {
        console.log(newspostValidator.update.errors);
        throw new ValidatorError("Invalid newspost data");
      }

      return await NewspostsRepository.update(id, data);
    } catch (err) {
      if (err instanceof ValidatorError) {
        throw err;
      }

      throw new NewspostsServiceError("Failed to update newspost");
    }
  }

  async delete(id: number) {
    try {
      return await NewspostsRepository.delete(id);
    } catch (err) {
      console.log(err);
      throw new NewspostsServiceError("Failed to delete newspost");
    }
  }
}

export default new NewspostsService();
