import AppDataSource from "../data-source.js";

const testConnection = async () => {
  try {
    await AppDataSource.initialize();

    console.log("TypeORM connected successfully!");
  } catch (err) {
    console.error("Database connection failed:", err);
  } finally {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
  }
};

testConnection();
