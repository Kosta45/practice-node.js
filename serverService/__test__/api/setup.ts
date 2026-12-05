import { beforeAll, afterAll, afterEach } from "@jest/globals";

import AppDataSource from "../../db/data-source.js";

beforeAll(async () => {
  if (process.env.NODE_ENV !== "test" || !process.env.TEST_DATABASE_URL) {
    throw new Error("Refusing to run API tests without TEST_DATABASE_URL");
  }

  await AppDataSource.initialize();
});

afterEach(async () => {
  await AppDataSource.query(`
    TRUNCATE TABLE "newsPosts", "users"
    RESTART IDENTITY CASCADE;
  `);
});

afterAll(async () => {
  if (AppDataSource.isInitialized) {
    await AppDataSource.destroy();
  }
});
