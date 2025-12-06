import { Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from './config/config.module';
import { DatabaseModule } from './database/database.module';
import { DocumentsModule } from './documents/documents.module';

@Module({
  imports: [
    ConfigModule,
    DatabaseModule,
    DocumentsModule,
    MulterModule.register({
      dest: './uploads', // Temporary directory for uploads
    }),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
