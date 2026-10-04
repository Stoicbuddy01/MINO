import { AIProvider } from './ai-provider.interface';

export class GeminiProvider implements AIProvider {
  public readonly name = 'gemini';
  public readonly model = 'gemini-2.5-flash';

  constructor(private apiKey: string) {
    if (!apiKey) {
      throw new Error('Gemini API key is not configured');
    }
  }

  public async generateText(prompt: string, options?: { maxTokens?: number; temperature?: number; }): Promise<string> {
    return this.fetchFromGemini(prompt, {
      maxOutputTokens: options?.maxTokens,
      temperature: options?.temperature,
    });
  }

  public async generateJSON(prompt: string, options?: { temperature?: number; }): Promise<any> {
    const rawText = await this.fetchFromGemini(prompt, {
      temperature: options?.temperature,
      responseMimeType: 'application/json',
    });
    try {
      return JSON.parse(rawText);
    } catch (error) {
      const parseError = new Error('Gemini returned an invalid JSON response');
      (parseError as any).code = 'PROVIDER_INVALID_RESPONSE';
      (parseError as any).statusCode = 502;
      (parseError as any).cause = error;
      throw parseError;
    }
  }

  private async fetchFromGemini(prompt: string, generationConfig: any): Promise<string> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout

    let response;
    try {
      response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:generateContent?key=${this.apiKey}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          signal: controller.signal,
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: prompt,
                  },
                ],
              },
            ],
            generationConfig,
          }),
        }
      );
      clearTimeout(timeoutId);
    } catch (fetchErr: any) {
      clearTimeout(timeoutId);
      if (fetchErr.name === 'AbortError') {
        const err = new Error('AI service request timed out. Please try again in a few moments.');
        (err as any).statusCode = 504;
        throw err;
      }
      throw fetchErr;
    }

    if (!response.ok) {
      const errorText = await response.text();
      const err = new Error(`Gemini API Error (status ${response.status}): ${errorText}`);
      (err as any).statusCode = response.status;

      // For 429 errors, parse the Gemini response to extract retry info
      if (response.status === 429) {
        (err as any).code = 'AI_RATE_LIMIT_EXCEEDED';
        err.message = 'Daily AI quota exhausted. Please try again later.';
        try {
          const errorJson = JSON.parse(errorText);
          const retryInfo = errorJson?.error?.details?.find(
            (d: any) => d['@type']?.includes('RetryInfo')
          );
          const quotaFailure = errorJson?.error?.details?.find(
            (d: any) => d['@type']?.includes('QuotaFailure')
          );

          // Extract retry delay in seconds
          if (retryInfo?.retryDelay) {
            const delayMatch = retryInfo.retryDelay.match(/(\d+)/);
            if (delayMatch) {
              (err as any).retrySeconds = parseInt(delayMatch[1], 10);
            }
          }

          // Detect if this is a daily limit vs per-minute limit
          const isDailyLimit = quotaFailure?.violations?.some(
            (v: any) => v.quotaId?.includes('PerDay')
          );
          (err as any).isDailyLimit = isDailyLimit;
        } catch {
          // If parsing fails, just use defaults
        }
      }

      throw err;
    }

    const responseData: any = await response.json();
    const rawText = responseData.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!rawText) {
      throw new Error('No suggestions returned by Gemini API');
    }

    return rawText;
  }
}
