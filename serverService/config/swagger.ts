import "dotenv/config";
import swaggerAutogen from "swagger-autogen";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readFile } from "node:fs/promises";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const swagger = swaggerAutogen();

const outputFile = path.resolve(__dirname, "../swagger-output.json");

const endpointsFiles = [path.resolve(__dirname, "../index.ts")];

const doc = {
  info: {
    title: "News Service API",
    description: "API documentation for News Service",
    version: "1.0.0",
  },
  host: `localhost:${process.env.PORT ?? 8000}`,
  schemes: ["http"],
  consumes: ["application/json"],
  produces: ["application/json"],
};

export const generateSwagger = async () => {
  await swagger(outputFile, endpointsFiles, doc);

  const content = await readFile(outputFile, "utf-8");

  return JSON.parse(content);
};
