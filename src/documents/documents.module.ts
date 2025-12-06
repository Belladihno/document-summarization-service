import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DocumentsController } from './documents.controller';
import { DocumentsService } from './documents.service';
import { Document } from './document.entity';
import { StorageModule } from '../storage/storage.module';
import { TextExtractionModule } from '../text-extraction/text-extraction.module';
import { LlmModule } from '../llm/llm.module';
import { ConfigModule } from '../config/config.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Document]),
    StorageModule,
    TextExtractionModule,
    LlmModule,
    ConfigModule,
  ],
  controllers: [DocumentsController],
  providers: [DocumentsService],
})
export class DocumentsModule {}
