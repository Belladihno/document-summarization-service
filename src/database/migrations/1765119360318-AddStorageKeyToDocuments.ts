import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddStorageKeyToDocuments1765119360318 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "documents" ADD "storageKey" varchar(255)`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "documents" DROP COLUMN "storageKey"`);
  }
}
