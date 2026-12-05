import "reflect-metadata";
import { DataSource } from "typeorm";
import "dotenv/config";
import { User } from "./database/User.js";
import { Newspost } from "./database/Newspost.js";

const requiredEnv = (name: string): string => {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
};

const AppDataSource = new DataSource({
  type: "postgres",
  url:
    process.env.NODE_ENV === "test"
      ? requiredEnv("TEST_DATABASE_URL")
      : requiredEnv("DATABASE_URL"),
  ssl: {
    rejectUnauthorized: false,
  },
  synchronize: false,
  logging: true,
  entities: [User, Newspost],
  migrations: process.env.NODE_ENV === "test" ? [] : ["db/migrations/*.ts"],
  migrationsTableName: "migrations",
});

export default AppDataSource;
