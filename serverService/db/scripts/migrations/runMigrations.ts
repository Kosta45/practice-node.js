import AppDataSource from "../../data-source.js";

const runMigrations = async () => {
  try {
    await AppDataSource.initialize();

    const migrations = await AppDataSource.runMigrations();

    console.log("Migrations completed:", migrations.length);
  } catch (error) {
    console.error("Migration error:", error);
  } finally {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
  }
};

runMigrations();
