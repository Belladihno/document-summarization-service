import { MigrationInterface, QueryRunner } from 'typeorm';

export class IncreaseMimeTypeLength1765027115242 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "documents" ALTER COLUMN "mimeType" TYPE varchar(100)`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "documents" ALTER COLUMN "mimeType" TYPE varchar(50)`,
    );
  }
}
