import { type MigrationInterface, type QueryRunner } from "typeorm";

export class AddGenreAndIsPrivateToNewsPosts1730000000001 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TYPE "public"."newsPosts_genre_enum"
      AS ENUM ('Politic', 'Business', 'Sport', 'Other')
    `);

    await queryRunner.query(`
      ALTER TABLE "newsPosts"
      ADD COLUMN "genre" "public"."newsPosts_genre_enum" NOT NULL DEFAULT 'Other',
      ADD COLUMN "isPrivate" BOOLEAN NOT NULL DEFAULT false
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "newsPosts"
      DROP COLUMN "isPrivate",
      DROP COLUMN "genre"
    `);

    await queryRunner.query(`
      DROP TYPE "public"."newsPosts_genre_enum"
    `);
  }
}
