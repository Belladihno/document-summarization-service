import { Injectable } from '@nestjs/common';
import axios, { AxiosInstance } from 'axios';
import { ConfigService } from '../config/config.service';
import { LlmRequest, LlmResponse, OpenRouterResponse } from './llm.interface';

@Injectable()
export class LlmService {
  private readonly httpClient: AxiosInstance;

  constructor(private readonly configService: ConfigService) {
    const llmConfig = this.configService.llm;
    this.httpClient = axios.create({
      baseURL: llmConfig.baseUrl,
      headers: {
        Authorization: `Bearer ${llmConfig.apiKey}`,
        'Content-Type': 'application/json',
      },
    });
  }

  async analyzeText(text: string): Promise<LlmResponse> {
    const prompt = `
Analyze the following document text and provide:
1. A concise summary (max 200 words)
2. The document type (one of: invoice, cv, report, letter, contract, other)
3. Extract relevant metadata as key-value pairs (e.g., dates, sender/recipient, amounts, invoice numbers, email addresses, etc.)

Return the response as a valid JSON object with keys: summary, documentType, metadata.

Document text:
${text.substring(0, 10000)} // Limit text length
    `.trim();

    const request: LlmRequest = {
      model: this.configService.llm.model,
      messages: [{ role: 'user', content: prompt }],
    };

    try {
      const response = await this.httpClient.post<OpenRouterResponse>(
        '/chat/completions',
        request,
      );
      const content = response.data.choices[0]?.message?.content;

      if (!content) {
        throw new Error('No response from LLM');
      }

      // Extract JSON from markdown code block if present
      let jsonString = content;
      if (content.includes('```json')) {
        const match = content.match(/```json\s*(\{[\s\S]*?\})\s*```/);
        if (match) {
          jsonString = match[1];
        }
      }

      // Parse JSON from response
      const parsed = JSON.parse(jsonString) as LlmResponse;
      return parsed;
    } catch (error: unknown) {
      console.error('LLM request error:', error);
      const errorMessage =
        error instanceof Error ? error.message : 'LLM analysis failed';
      throw new Error(`LLM analysis failed: ${errorMessage}`);
    }
  }
}
