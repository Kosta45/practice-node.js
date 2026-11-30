import { faker } from "@faker-js/faker";
import { hash } from "bcryptjs";
import AppDataSource from "../../data-source.js";
import { User } from "../../database/User.js";
import { Newspost } from "../../database/Newspost.js";

const seed = async () => {
  await AppDataSource.initialize();

  try {
    const userRepository = AppDataSource.getRepository(User);
    const newsRepository = AppDataSource.getRepository(Newspost);

    // 1. Find or create standard user
    const email = "seed.user@example.com";

    let user = await userRepository.findOneBy({ email });

    if (!user) {
      const password = await hash("SeedPassword123!", 10);

      user = await userRepository.save({
        email,
        password,
      });

      console.log("Standard user created");
    } else {
      console.log("Standard user already exists");
    }

    // 2. Check existing news
    const existingNews = await newsRepository.find({
      where: {
        author: { id: user.id },
      },
    });

    const postsToCreate = 20 - existingNews.length;

    if (postsToCreate <= 0) {
      console.log("20 news posts already exist");
      return;
    }

    // 3. Generate news
    const genres = ["Politic", "Business", "Sport", "Other"] as const;

    const newsPosts = Array.from({ length: postsToCreate }, () => ({
      title: faker.lorem.sentence(),
      text: faker.lorem.paragraph(),
      genre: faker.helpers.arrayElement(genres),
      isPrivate: false,
      author: user,
    }));

    await newsRepository.save(newsPosts);

    console.log(`${postsToCreate} news posts created`);
  } finally {
    await AppDataSource.destroy();
  }
};

seed().catch((error) => {
  console.error("Seed error:", error);
  process.exitCode = 1;
});
