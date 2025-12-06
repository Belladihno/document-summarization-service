import { Injectable } from '@nestjs/common';
import { ConfigService as NestConfigService } from '@nestjs/config';
import {
  DatabaseConfig,
  StorageConfig,
  LlmConfig,
  AppConfig,
} from './config.interface';

@Injectable()
export class ConfigService {
  constructor(private readonly configService: NestConfigService) {}

  get database(): DatabaseConfig {
    return {
      host: this.configService.get<string>('DATABASE_HOST') ?? 'localhost',
      port: this.configService.get<number>('DATABASE_PORT') ?? 5432,
      username:
        this.configService.get<string>('DATABASE_USERNAME') ?? 'postgres',
      password:
        this.configService.get<string>('DATABASE_PASSWORD') ?? 'password',
      database: this.configService.get<string>('DATABASE_NAME') ?? 'docs_db',
    };
  }

  get storage(): StorageConfig {
    const provider =
      this.configService.get<string>('STORAGE_PROVIDER') ?? 'minio';
    if (provider !== 's3' && provider !== 'minio') {
      throw new Error('Invalid storage provider');
    }
    return {
      provider,
      endpoint: this.configService.get<string>('STORAGE_ENDPOINT'),
      port: this.configService.get<number>('STORAGE_PORT') ?? 9000,
      accessKey: this.configService.get<string>('STORAGE_ACCESS_KEY') ?? '',
      secretKey: this.configService.get<string>('STORAGE_SECRET_KEY') ?? '',
      bucket: this.configService.get<string>('STORAGE_BUCKET') ?? 'documents',
      region: this.configService.get<string>('STORAGE_REGION'),
    };
  }

  get llm(): LlmConfig {
    return {
      apiKey: this.configService.get<string>('OPENROUTER_API_KEY') ?? '',
      baseUrl:
        this.configService.get<string>('OPENROUTER_BASE_URL') ??
        'https://openrouter.ai/api/v1',
      model:
        this.configService.get<string>('OPENROUTER_MODEL') ??
        'openai/gpt-4o-mini',
    };
  }

  get app(): AppConfig {
    return {
      port: this.configService.get<number>('PORT') ?? 3000,
      maxFileSize:
        this.configService.get<number>('MAX_FILE_SIZE') ?? 5 * 1024 * 1024, // 5MB
    };
  }
}
