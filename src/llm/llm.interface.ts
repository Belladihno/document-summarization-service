export interface LlmRequest {
  model: string;
  messages: Array<{
    role: 'user' | 'assistant' | 'system';
    content: string;
  }>;
}

export interface LlmResponse {
  summary: string;
  documentType: string;
  metadata: Record<string, unknown>;
}

export interface OpenRouterMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface OpenRouterChoice {
  message: OpenRouterMessage;
  finish_reason: string;
}

export interface OpenRouterResponse {
  choices: OpenRouterChoice[];
}
