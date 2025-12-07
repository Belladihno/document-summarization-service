import { Injectable, PipeTransform } from '@nestjs/common';
import { ConfigService } from '../config/config.service';
import { FileValidationException } from './exceptions';
import { UploadedFile } from '../storage/storage.interface';

@Injectable()
export class FileValidationPipe implements PipeTransform<
  unknown,
  UploadedFile
> {
  constructor(private readonly configService: ConfigService) {}

  transform(file: unknown): UploadedFile {
    if (!file || typeof file !== 'object') {
      throw new FileValidationException('No file provided');
    }

    const f = file as UploadedFile;
    const allowedTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/msword',
    ];
    const allowedExtensions = ['pdf', 'docx', 'doc'];

    // Check mimetype
    if (!allowedTypes.includes(f.mimetype)) {
      throw new FileValidationException(
        'Invalid file type. Only PDF and DOCX files are allowed.',
      );
    }

    // Check file extension
    const extension = f.originalname.split('.').pop()?.toLowerCase();
    if (!extension || !allowedExtensions.includes(extension)) {
      throw new FileValidationException(
        'Invalid file extension. Only .pdf, .docx, and .doc files are allowed.',
      );
    }

    const maxSize = this.configService.app.maxFileSize;
    if (f.size > maxSize) {
      throw new FileValidationException(
        `File size exceeds maximum allowed size of ${maxSize} bytes.`,
      );
    }

    return f;
  }
}
