import { Expose } from 'class-transformer';
import { DocumentType, DocumentStatus } from '../document.entity';

export class DocumentResponseDto {
  @Expose()
  id!: string;

  @Expose()
  name!: string;

  @Expose()
  size!: number;

  @Expose()
  mimeType!: string;

  @Expose()
  uploadDate!: Date;

  @Expose()
  storageUrl!: string | null;

  @Expose()
  extractedText!: string | null;

  @Expose()
  summary!: string | null;

  @Expose()
  documentType!: DocumentType;

  @Expose()
  metadata!: Record<string, unknown> | null;

  @Expose()
  status!: DocumentStatus;
}
