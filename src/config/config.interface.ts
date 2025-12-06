export interface DatabaseConfig {
  host: string;
  port: number;
  username: string;
  password: string;
  database: string;
}

export interface StorageConfig {
  provider: 's3' | 'minio';
  endpoint?: string;
  port?: number;
  accessKey: string;
  secretKey: string;
  bucket: string;
  region?: string;
}

export interface LlmConfig {
  apiKey: string;
  baseUrl: string;
  model: string;
}

export interface AppConfig {
  port: number;
  maxFileSize: number;
}
