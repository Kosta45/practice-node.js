import { jest, describe, it, expect, beforeEach } from "@jest/globals";

jest.unstable_mockModule("../NewspostsRepository.js", () => ({
  default: {
    getAll: jest.fn(),
    getById: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
}));

const { default: NewspostsService } = await import("../NewspostsService.js");
const { default: NewspostsRepository } =
  await import("../NewspostsRepository.js");

const { ValidatorError } = await import("../errors/ValidatorError.js");
const { NewspostsServiceError } =
  await import("../errors/NewspostsServiceError.js");

const repository = jest.mocked(NewspostsRepository);

const validPost = {
  title: "Test news",
  text: "Test news content",
  genre: "Other" as const,
  isPrivate: false,
};

describe("NewspostsService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // GET ALL
  describe("getAll", () => {
    it("should return all newsposts", async () => {
      const posts = [{ id: 1, ...validPost }];
      repository.getAll.mockResolvedValue(posts as never);

      const result = await NewspostsService.getAll({
        page: 1,
        size: 10,
      });

      expect(result).toEqual(posts);
      expect(repository.getAll).toHaveBeenCalledWith({
        page: 1,
        size: 10,
      });
    });

    it("should throw NewspostsServiceError if repository fails", async () => {
      repository.getAll.mockRejectedValue(new Error("Database error"));

      await expect(
        NewspostsService.getAll({ page: 1, size: 10 }),
      ).rejects.toThrow(NewspostsServiceError);
    });
  });

  // GET BY ID
  describe("getById", () => {
    it("should return a newspost by ID", async () => {
      const post = { id: 1, ...validPost };
      repository.getById.mockResolvedValue(post as never);

      const result = await NewspostsService.getById(1);

      expect(result).toEqual(post);
      expect(repository.getById).toHaveBeenCalledWith(1);
    });

    it("should throw NewspostsServiceError if repository fails", async () => {
      repository.getById.mockRejectedValue(new Error("Database error"));

      await expect(NewspostsService.getById(1)).rejects.toThrow(
        NewspostsServiceError,
      );
    });
  });

  // CREATE
  describe("create", () => {
    it("should reject title shorter than 3 characters", async () => {
      const invalidPost = {
        ...validPost,
        title: "ab",
      };

      await expect(NewspostsService.create(invalidPost, 10)).rejects.toThrow(
        ValidatorError,
      );

      expect(repository.create).not.toHaveBeenCalled();
    });

    it("should reject title longer than 50 characters", async () => {
      const invalidPost = {
        ...validPost,
        title: "x".repeat(51),
      };

      await expect(NewspostsService.create(invalidPost, 10)).rejects.toThrow(
        ValidatorError,
      );

      expect(repository.create).not.toHaveBeenCalled();
    });

    it("should reject text shorter than 21 characters", async () => {
      const invalidPost = {
        ...validPost,
        text: "x".repeat(20),
      };

      await expect(NewspostsService.create(invalidPost, 10)).rejects.toThrow(
        ValidatorError,
      );

      expect(repository.create).not.toHaveBeenCalled();
    });

    it("should reject text longer than 256 characters", async () => {
      const invalidPost = {
        ...validPost,
        text: "x".repeat(257),
      };

      await expect(NewspostsService.create(invalidPost, 10)).rejects.toThrow(
        ValidatorError,
      );

      expect(repository.create).not.toHaveBeenCalled();
    });
  });

  // UPDATE
  describe("update", () => {
    it("should reject title shorter than 3 characters", async () => {
      await expect(NewspostsService.update(1, { title: "ab" })).rejects.toThrow(
        ValidatorError,
      );

      expect(repository.update).not.toHaveBeenCalled();
    });

    it("should reject title longer than 50 characters", async () => {
      await expect(
        NewspostsService.update(1, { title: "x".repeat(51) }),
      ).rejects.toThrow(ValidatorError);

      expect(repository.update).not.toHaveBeenCalled();
    });

    it("should reject text shorter than 21 characters", async () => {
      await expect(
        NewspostsService.update(1, { text: "x".repeat(20) }),
      ).rejects.toThrow(ValidatorError);

      expect(repository.update).not.toHaveBeenCalled();
    });

    it("should reject text longer than 256 characters", async () => {
      await expect(
        NewspostsService.update(1, { text: "x".repeat(257) }),
      ).rejects.toThrow(ValidatorError);

      expect(repository.update).not.toHaveBeenCalled();
    });
  });

  // DELETE
  describe("delete", () => {
    it("should delete a newspost", async () => {
      repository.delete.mockResolvedValue(undefined as never);

      await NewspostsService.delete(1);

      expect(repository.delete).toHaveBeenCalledWith(1);
    });

    it("should throw NewspostsServiceError if repository fails", async () => {
      repository.delete.mockRejectedValue(new Error("Database error"));

      await expect(NewspostsService.delete(1)).rejects.toThrow(
        NewspostsServiceError,
      );
    });
  });
});
