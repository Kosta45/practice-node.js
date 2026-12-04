import { jest, describe, it, expect, beforeEach } from "@jest/globals";

process.env.JWT_SECRET = "test-secret";

type TestUser = {
  id: number;
  email: string;
  password: string;
};

const userRepositoryMock = {
  findOneBy:
    jest.fn<(conditions: { email: string }) => Promise<TestUser | null>>(),
  create: jest.fn<(data: { email: string; password: string }) => TestUser>(),
  save: jest.fn<(user: TestUser) => Promise<TestUser>>(),
};

const hashMock =
  jest.fn<(password: string, rounds: number) => Promise<string>>();

const compareMock =
  jest.fn<(password: string, hashedPassword: string) => Promise<boolean>>();

jest.unstable_mockModule("../db/data-source.js", () => ({
  default: {
    getRepository: jest.fn(() => userRepositoryMock),
  },
}));

jest.unstable_mockModule("bcryptjs", () => ({
  default: {
    hash: hashMock,
    compare: compareMock,
  },
}));

const { AuthService } = await import("../auth/AuthService.js");

const authService = new AuthService();

const validEmail = "test@example.com";
const validPassword = "password123";
const hashedPassword = "hashed_password";

const existingUser: TestUser = {
  id: 1,
  email: validEmail,
  password: hashedPassword,
};

describe("AuthService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("register", () => {
    it("should register a new user", async () => {
      userRepositoryMock.findOneBy.mockResolvedValue(null);
      hashMock.mockResolvedValue(hashedPassword);
      userRepositoryMock.create.mockReturnValue(existingUser);
      userRepositoryMock.save.mockResolvedValue(existingUser);

      const result = await authService.register(
        validEmail,
        validPassword,
        validPassword,
      );

      expect(result.user).toEqual({
        id: existingUser.id,
        email: existingUser.email,
      });

      expect(result.token).toMatch(/^Bearer /);

      expect(userRepositoryMock.findOneBy).toHaveBeenCalledWith({
        email: validEmail,
      });

      expect(hashMock).toHaveBeenCalledWith(validPassword, 10);

      expect(userRepositoryMock.create).toHaveBeenCalledWith({
        email: validEmail,
        password: hashedPassword,
      });

      expect(userRepositoryMock.save).toHaveBeenCalledWith(existingUser);
    });

    it("should reject if passwords do not match", async () => {
      await expect(
        authService.register(validEmail, validPassword, "different123"),
      ).rejects.toThrow("Passwords do not match.");

      expect(userRepositoryMock.findOneBy).not.toHaveBeenCalled();
    });

    it("should reject invalid email", async () => {
      await expect(
        authService.register("invalid-email", validPassword, validPassword),
      ).rejects.toThrow("Password or email is invalid.");

      expect(userRepositoryMock.findOneBy).not.toHaveBeenCalled();
    });

    it("should reject password shorter than 8 characters", async () => {
      await expect(
        authService.register(validEmail, "short", "short"),
      ).rejects.toThrow("Password or email is invalid.");

      expect(userRepositoryMock.findOneBy).not.toHaveBeenCalled();
    });

    it("should reject if user already exists", async () => {
      userRepositoryMock.findOneBy.mockResolvedValue(existingUser);

      await expect(
        authService.register(validEmail, validPassword, validPassword),
      ).rejects.toThrow("User already exists!");

      expect(hashMock).not.toHaveBeenCalled();
      expect(userRepositoryMock.create).not.toHaveBeenCalled();
    });

    it("should normalize email before registration", async () => {
      userRepositoryMock.findOneBy.mockResolvedValue(null);
      hashMock.mockResolvedValue(hashedPassword);
      userRepositoryMock.create.mockReturnValue(existingUser);
      userRepositoryMock.save.mockResolvedValue(existingUser);

      await authService.register(
        "  TEST@EXAMPLE.COM  ",
        validPassword,
        validPassword,
      );

      expect(userRepositoryMock.findOneBy).toHaveBeenCalledWith({
        email: validEmail,
      });
    });
  });

  describe("login", () => {
    it("should login user with valid credentials", async () => {
      userRepositoryMock.findOneBy.mockResolvedValue(existingUser);
      compareMock.mockResolvedValue(true);

      const result = await authService.login({
        email: validEmail,
        password: validPassword,
      });

      expect(result.token).toMatch(/^Bearer /);

      expect(userRepositoryMock.findOneBy).toHaveBeenCalledWith({
        email: validEmail,
      });

      expect(compareMock).toHaveBeenCalledWith(validPassword, hashedPassword);
    });

    it("should reject if user does not exist", async () => {
      userRepositoryMock.findOneBy.mockResolvedValue(null);

      await expect(
        authService.login({
          email: validEmail,
          password: validPassword,
        }),
      ).rejects.toThrow("Invalid email or password.");

      expect(compareMock).not.toHaveBeenCalled();
    });

    it("should reject if password is incorrect", async () => {
      userRepositoryMock.findOneBy.mockResolvedValue(existingUser);
      compareMock.mockResolvedValue(false);

      await expect(
        authService.login({
          email: validEmail,
          password: "wrongpassword",
        }),
      ).rejects.toThrow("Invalid email or password.");
    });

    it("should normalize email before login", async () => {
      userRepositoryMock.findOneBy.mockResolvedValue(existingUser);
      compareMock.mockResolvedValue(true);

      await authService.login({
        email: "  TEST@EXAMPLE.COM  ",
        password: validPassword,
      });

      expect(userRepositoryMock.findOneBy).toHaveBeenCalledWith({
        email: validEmail,
      });
    });
  });
});
