import { type MigrationInterface, type QueryRunner } from "typeorm";

export class UpdateNewsAndUsers1730000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    //  deleted users
    await queryRunner.query(`
      ALTER TABLE "users"
      ADD COLUMN "deleted" BOOLEAN NOT NULL DEFAULT false
    `);

    //  deleted  newsPosts
    await queryRunner.query(`
      ALTER TABLE "newsPosts"
      ADD COLUMN "deleted" BOOLEAN NOT NULL DEFAULT false
    `);

    // title to header
    await queryRunner.query(`
      ALTER TABLE "newsPosts"
      RENAME COLUMN "title" TO "header"
    `);

    // find news by authorId
    await queryRunner.query(`
      CREATE INDEX "IDX_newsPosts_authorId"
      ON "newsPosts" ("authorId")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // delete authorId
    await queryRunner.query(`
      DROP INDEX "IDX_newsPosts_authorId"
    `);

    // return previous name of column
    await queryRunner.query(`
      ALTER TABLE "newsPosts"
      RENAME COLUMN "header" TO "title"
    `);

    //  deleted from newsPosts
    await queryRunner.query(`
      ALTER TABLE "newsPosts"
      DROP COLUMN "deleted"
    `);

    //  deleted from users
    await queryRunner.query(`
      ALTER TABLE "users"
      DROP COLUMN "deleted"
    `);
  }
}
