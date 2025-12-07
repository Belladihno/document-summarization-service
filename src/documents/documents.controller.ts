import {
  Controller,
  Post,
  Get,
  Delete,
  Param,
  UseInterceptors,
  UploadedFile,
  UploadedFiles,
  UsePipes,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { DocumentsService } from './documents.service';
import { ConfigService } from '../config/config.service';
import { FileValidationPipe } from '../common/file-validation.pipe';
import { DocumentResponseDto } from './dto/document-response.dto';
import type { UploadedFile as UploadedFileInterface } from '../storage/storage.interface';
import { plainToInstance } from 'class-transformer';
import { Throttle } from '@nestjs/throttler';

@Controller('documents')
export class DocumentsController {
  constructor(
    private readonly documentsService: DocumentsService,
    private readonly configService: ConfigService,
  ) {}

  @Get()
  async getAllDocuments(): Promise<DocumentResponseDto[]> {
    const documents = await this.documentsService.getAllDocuments();
    return documents.map((doc) =>
      plainToInstance(DocumentResponseDto, doc, {
        excludeExtraneousValues: true,
      }),
    );
  }

  @Delete()
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteAllDocuments(): Promise<void> {
    await this.documentsService.deleteAllDocuments();
  }

  @Post('upload')
  @Throttle({ default: { limit: 5, ttl: 60000 } })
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

  @Post('upload/batch')
  @Throttle({ default: { limit: 2, ttl: 60000 } })
  @UseInterceptors(FilesInterceptor('files', 10))
  async uploadDocumentsBatch(
    @UploadedFiles() files: UploadedFileInterface[],
  ): Promise<DocumentResponseDto[]> {
    // Apply validation to each file
    const validatedFiles = files.map((file) => {
      const pipe = new FileValidationPipe(this.configService);
      return pipe.transform(file);
    });
    const documents =
      await this.documentsService.uploadDocuments(validatedFiles);

    return documents.map((doc) =>
      plainToInstance(DocumentResponseDto, doc, {
        excludeExtraneousValues: true,
      }),
    );
  }

  @Post(':id/analyze')
  @HttpCode(HttpStatus.OK)
  async analyzeDocument(@Param('id') id: string): Promise<DocumentResponseDto> {
    const document = await this.documentsService.analyzeDocument(id);
    return plainToInstance(DocumentResponseDto, document, {
      excludeExtraneousValues: true,
    });
  }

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

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteDocument(@Param('id') id: string): Promise<void> {
    await this.documentsService.deleteDocument(id);
  }
}
