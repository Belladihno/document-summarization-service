import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Document, DocumentType, DocumentStatus } from './document.entity';
import { StorageService } from '../storage/storage.service';
import { TextExtractionService } from '../text-extraction/text-extraction.service';
import { LlmService } from '../llm/llm.service';
import { UploadedFile } from '../storage/storage.interface';
import {
  StorageException,
  TextExtractionException,
  LlmException,
} from '../common/exceptions';

@Injectable()
export class DocumentsService {
  private readonly logger = new Logger(DocumentsService.name);

  constructor(
    @InjectRepository(Document)
    private readonly documentRepository: Repository<Document>,
    private readonly storageService: StorageService,
    private readonly textExtractionService: TextExtractionService,
    private readonly llmService: LlmService,
  ) {}

  async uploadDocument(file: UploadedFile): Promise<Document> {
    this.logger.log(`Starting upload for file: ${file.originalname}`);

    try {
      // Upload to storage
      this.logger.log('Uploading to storage...');
      const storageResult = await this.storageService.uploadFile(file);
      this.logger.log(`Storage upload successful: ${storageResult.url}`);

      // Extract text
      this.logger.log('Extracting text...');
      const extracted = await this.textExtractionService.extractText(
        file.buffer,
        file.mimetype,
      );
      if (extracted.error) {
        this.logger.error(`Text extraction failed: ${extracted.error}`);
        throw new TextExtractionException(extracted.error);
      }
      this.logger.log(
        `Text extraction successful, length: ${extracted.text.length}`,
      );

      // Create document record
      this.logger.log('Saving to database...');
      const document = this.documentRepository.create({
        name: file.originalname,
        size: file.size,
        mimeType: file.mimetype,
        storageUrl: storageResult.url,
        extractedText: extracted.text,
        status: DocumentStatus.UPLOADED,
      });

      const savedDocument = await this.documentRepository.save(document);
      this.logger.log(`Document saved with ID: ${savedDocument.id}`);

      return savedDocument;
    } catch (error: unknown) {
      this.logger.error('Upload failed', error);

      if (error instanceof TextExtractionException) {
        throw error;
      }
      const message = error instanceof Error ? error.message : 'Upload failed';
      throw new StorageException(message);
    }
  }

  async analyzeDocument(id: string): Promise<Document> {
    const document = await this.documentRepository.findOne({ where: { id } });
    if (!document) {
      throw new Error('Document not found');
    }

    if (!document.extractedText) {
      throw new Error('Document has no extracted text');
    }

    try {
      const analysis = await this.llmService.analyzeText(
        document.extractedText,
      );

      document.summary = analysis.summary;
      document.documentType = analysis.documentType as DocumentType;
      document.metadata = analysis.metadata;
      document.status = DocumentStatus.ANALYZED;

      return await this.documentRepository.save(document);
    } catch (error: unknown) {
      document.status = DocumentStatus.FAILED;
      await this.documentRepository.save(document);
      const message =
        error instanceof Error ? error.message : 'Analysis failed';
      throw new LlmException(message);
    }
  }

  async getDocumentById(id: string): Promise<Document | null> {
    return await this.documentRepository.findOne({ where: { id } });
  }
}
