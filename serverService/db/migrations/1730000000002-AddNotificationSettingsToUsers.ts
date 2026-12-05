import { type MigrationInterface, type QueryRunner } from "typeorm";

export class AddNotificationSettingsToUsers1730000000002 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "users"
      ADD COLUMN "sendNotification" BOOLEAN NOT NULL DEFAULT false,
      ADD COLUMN "notificationChannel" VARCHAR(10) NOT NULL DEFAULT 'log'
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "users"
      DROP COLUMN "notificationChannel",
      DROP COLUMN "sendNotification"
    `);
  }
}
