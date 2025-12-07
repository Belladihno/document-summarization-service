import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

export enum DocumentType {
  INVOICE = 'invoice',
  CV = 'cv',
  REPORT = 'report',
  LETTER = 'letter',
  CONTRACT = 'contract',
  OTHER = 'other',
}

export enum DocumentStatus {
  UPLOADED = 'uploaded',
  ANALYZED = 'analyzed',
  FAILED = 'failed',
}

@Entity('documents')
export class Document {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 255 })
  name!: string;

  @Column({ type: 'bigint' })
  size!: number;

  @Column({ type: 'varchar', length: 100 })
  mimeType!: string;

  @CreateDateColumn()
  uploadDate!: Date;

  @Column({ type: 'varchar', length: 500, nullable: true })
  storageUrl!: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  storageKey!: string | null;

  @Column({ type: 'text', nullable: true })
  extractedText!: string | null;

  @Column({ type: 'text', nullable: true })
  summary!: string | null;

  @Column({
    type: 'enum',
    enum: DocumentType,
    default: DocumentType.OTHER,
  })
  documentType!: DocumentType;

  @Column({ type: 'jsonb', nullable: true })
  metadata!: Record<string, unknown> | null;

  @Column({
    type: 'enum',
    enum: DocumentStatus,
    default: DocumentStatus.UPLOADED,
  })
  status!: DocumentStatus;
}
