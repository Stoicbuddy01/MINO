import { PdfProvider } from './pdf-provider.interface';
import { PuppeteerPdfProvider } from './puppeteer-pdf.provider';

export class PdfService {
  private provider: PdfProvider;

  constructor(provider: PdfProvider = new PuppeteerPdfProvider()) {
    this.provider = provider;
  }

  /**
   * Generates a PDF buffer from HTML content.
   */
  public async generatePdf(htmlContent: string): Promise<Buffer> {
    return this.provider.generate(htmlContent);
  }
}

export const pdfService = new PdfService();
export default pdfService;
