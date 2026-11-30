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
  host: requiredEnv("DB_HOST"),
  port: Number(requiredEnv("DB_PORT")),
  username: requiredEnv("DB_USER"),
  password: requiredEnv("DB_PASSWORD"),
  database: requiredEnv("DB_NAME"),
  synchronize: false,
  logging: true,
  entities: [User, Newspost],
  migrations: ["db/migrations/*.ts"],
  migrationsTableName: "migrations",
});

export default AppDataSource;
