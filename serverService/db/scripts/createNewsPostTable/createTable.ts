import pool from "../../pool.js";

const createTable = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS "newsPosts" (
        id SERIAL PRIMARY KEY,
        title TEXT NOT NULL,
        text TEXT NOT NULL,
        "authorId" INTEGER NOT NULL REFERENCES users(id)
      )
    `);

    console.log("Tables created successfully!");
  } catch (err) {
    console.error(err);
  } finally {
    await pool.end();
  }
};

createTable();
