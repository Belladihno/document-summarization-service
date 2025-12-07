import { Injectable } from '@nestjs/common';
import { ConfigService } from '../config/config.service';
import { StorageResult, UploadedFile } from './storage.interface';
import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';
import { Client as MinioClient } from 'minio';

@Injectable()
export class StorageService {
  private s3Client?: S3Client;
  private minioClient?: MinioClient;

  constructor(private readonly configService: ConfigService) {
    const storageConfig = this.configService.storage;

    if (storageConfig.provider === 's3') {
      this.s3Client = new S3Client({
        region: storageConfig.region,
        credentials: {
          accessKeyId: storageConfig.accessKey,
          secretAccessKey: storageConfig.secretKey,
        },
      });
    } else if (storageConfig.provider === 'minio') {
      this.minioClient = new MinioClient({
        endPoint: storageConfig.endpoint ?? 'localhost',
        port: storageConfig.port ?? 9000,
        useSSL: false,
        accessKey: storageConfig.accessKey,
        secretKey: storageConfig.secretKey,
        region: storageConfig.region,
      });
    }
  }

  async uploadFile(file: UploadedFile): Promise<StorageResult> {
    const key = `${Date.now()}-${file.originalname}`;
    const storageConfig = this.configService.storage;

    if (storageConfig.provider === 's3' && this.s3Client) {
      const command = new PutObjectCommand({
        Bucket: storageConfig.bucket,
        Key: key,
        Body: file.buffer,
        ContentType: file.mimetype,
        ACL: 'private',
      });

      await this.s3Client.send(command);
      const url = `https://${storageConfig.bucket}.s3.${storageConfig.region}.amazonaws.com/${key}`;
      return { url, key };
    } else if (storageConfig.provider === 'minio' && this.minioClient) {
      const bucketExists = await this.minioClient.bucketExists(
        storageConfig.bucket,
      );
      if (!bucketExists) {
        await this.minioClient.makeBucket(storageConfig.bucket, 'us-east-1');
      }

      await this.minioClient.putObject(
        storageConfig.bucket,
        key,
        file.buffer,
        file.size,
        {
          'Content-Type': file.mimetype,
        },
      );
      // Generate presigned URL for download
      const presignedUrl = await this.minioClient.presignedGetObject(
        storageConfig.bucket,
        key,
        24 * 60 * 60, // 24 hours expiry
      );
      return { url: presignedUrl, key };
    } else {
      throw new Error('Storage provider not configured');
    }
  }

  async deleteFile(key: string): Promise<void> {
    const storageConfig = this.configService.storage;

    if (storageConfig.provider === 's3' && this.s3Client) {
      const command = new DeleteObjectCommand({
        Bucket: storageConfig.bucket,
        Key: key,
      });
      await this.s3Client.send(command);
    } else if (storageConfig.provider === 'minio' && this.minioClient) {
      await this.minioClient.removeObject(storageConfig.bucket, key);
    } else {
      throw new Error('Storage provider not configured');
    }
  }
}
