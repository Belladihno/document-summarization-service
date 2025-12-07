import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import { AppModule } from './app.module';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);

  // Enable global validation
  app.useGlobalPipes(new ValidationPipe());

  // Enable global throttling
  app.useGlobalGuards(app.get(ThrottlerGuard));

  // Enable CORS for easier testing
  app.enableCors();

  await app.listen(process.env.PORT ?? 3000);
}

void bootstrap();
