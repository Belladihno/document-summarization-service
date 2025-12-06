import { MigrationInterface, QueryRunner, Table } from 'typeorm';

export class CreateDocumentsTable1733782016000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'documents',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'name',
            type: 'varchar',
            length: '255',
          },
          {
            name: 'size',
            type: 'bigint',
          },
          {
            name: 'mimeType',
            type: 'varchar',
            length: '50',
          },
          {
            name: 'uploadDate',
            type: 'timestamp',
            default: 'now()',
          },
          {
            name: 'storageUrl',
            type: 'varchar',
            length: '500',
            isNullable: true,
          },
          {
            name: 'extractedText',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'summary',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'documentType',
            type: 'enum',
            enum: ['invoice', 'cv', 'report', 'letter', 'contract', 'other'],
            default: "'other'",
          },
          {
            name: 'metadata',
            type: 'jsonb',
            isNullable: true,
          },
          {
            name: 'status',
            type: 'enum',
            enum: ['uploaded', 'analyzed', 'failed'],
            default: "'uploaded'",
          },
        ],
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('documents');
  }
}
