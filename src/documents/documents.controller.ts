import {
  Controller,
  Post,
  Get,
  Param,
  UseInterceptors,
  UploadedFile,
  UsePipes,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { DocumentsService } from './documents.service';
import { FileValidationPipe } from '../common/file-validation.pipe';
import { DocumentResponseDto } from './dto/document-response.dto';
import type { UploadedFile as UploadedFileInterface } from '../storage/storage.interface';
import { plainToInstance } from 'class-transformer';

@Controller('documents')
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

  /**
   * Upload a document (PDF or DOCX, max 5MB)
   * @param file The uploaded file
   * @returns DocumentResponseDto
   */
  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  @UsePipes(FileValidationPipe)
  async uploadDocument(
    @UploadedFile() file: UploadedFileInterface,
  ): Promise<DocumentResponseDto> {
    const document = await this.documentsService.uploadDocument(file);
    return plainToInstance(DocumentResponseDto, document, {
      excludeExtraneousValues: true,
    });
  }

  /**
   * Analyze a document by ID
   * @param id Document ID
   * @returns DocumentResponseDto
   */
  @Post(':id/analyze')
  @HttpCode(HttpStatus.OK)
  async analyzeDocument(@Param('id') id: string): Promise<DocumentResponseDto> {
    const document = await this.documentsService.analyzeDocument(id);
    return plainToInstance(DocumentResponseDto, document, {
      excludeExtraneousValues: true,
    });
  }

  /**
   * Get document by ID
   * @param id Document ID
   * @returns DocumentResponseDto
   */
  @Get(':id')
  async getDocument(@Param('id') id: string): Promise<DocumentResponseDto> {
    const document = await this.documentsService.getDocumentById(id);
    if (!document) {
      throw new Error('Document not found');
    }
    return plainToInstance(DocumentResponseDto, document, {
      excludeExtraneousValues: true,
    });
  }
}
