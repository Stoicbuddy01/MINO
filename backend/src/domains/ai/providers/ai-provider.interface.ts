export interface AIProvider {
  readonly name: string;
  readonly model: string;
  
  /** Generate a text completion from a prompt string */
  generateText(prompt: string, options?: {
    maxTokens?: number;
    temperature?: number;
  }): Promise<string>;

  /** Generate a structured JSON completion from a prompt string */
  generateJSON(prompt: string, options?: {
    temperature?: number;
  }): Promise<any>;
}
