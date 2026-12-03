import "dotenv/config";
import { fileURLToPath } from "node:url";
import swaggerAutogenFactory from "swagger-autogen";
import { readFile } from "node:fs/promises";

import path from "node:path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const swaggerAutogen = swaggerAutogenFactory();
const swaggerFile = path.resolve(process.cwd(), "swagger-output.json");

const endpointsFiles = [
  path.resolve(__dirname, `../index.${path.extname(__filename).slice(1)}`),
];
const hostLink = `localhost:${process.env.PORT ?? 8000}`;

const swaggerDocument = {
  info: {
    title: "News Service API",
    description: "API documentation for News Service",
    version: "1.0.0",
  },
  host: `${hostLink}`,
  schemes: ["http"],
  consumes: ["application/json"],
  produces: ["application/json"],
};

export const generateSwagger = async () => {
  await swaggerAutogen(swaggerFile, endpointsFiles, swaggerDocument);

  const file = await readFile(swaggerFile, "utf-8");

  return JSON.parse(file);
};
