import { Module } from '@nestjs/common';
import { ConfigModule } from '../config/config.module';
import { LlmService } from './llm.service';

@Module({
  imports: [ConfigModule],
  providers: [LlmService],
  exports: [LlmService],
})
export class LlmModule {}
