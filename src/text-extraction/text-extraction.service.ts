import { Injectable } from '@nestjs/common';
import * as mammoth from 'mammoth';
import { ExtractedText } from './text-extraction.interface';

@Injectable()
export class TextExtractionService {
  async extractText(buffer: Buffer, mimeType: string): Promise<ExtractedText> {
    try {
      if (mimeType === 'application/pdf') {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-explicit-any
        const pdfParseModule = (await import('pdf-parse')) as any;
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
        const pdfParse = pdfParseModule.default || pdfParseModule;
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call
        const data = await pdfParse(buffer);
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
        return { text: data.text };
      } else if (
        mimeType ===
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
        mimeType === 'application/msword'
      ) {
        const result = await mammoth.extractRawText({ buffer });
        return { text: result.value };
      } else {
        throw new Error(`Unsupported file type: ${mimeType}`);
      }
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';
      return { text: '', error: errorMessage };
    }
  }
}
