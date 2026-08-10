import puppeteer from 'puppeteer';
import { PdfProvider } from './pdf-provider.interface';

export class PuppeteerPdfProvider implements PdfProvider {
  public async generate(html: string): Promise<Buffer> {
    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    try {
      const page = await browser.newPage();
      
      // Set the page content and wait for network idle to ensure fonts/styles load
      await page.setContent(html, { 
        waitUntil: 'networkidle0',
        timeout: 30000
      });
      
      // Generate PDF with exact layout margins (16mm on all sides), A4 format, printBackground: true
      const pdfBuffer = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: {
          top: '16mm',
          bottom: '16mm',
          left: '16mm',
          right: '16mm'
        }
      });

      return Buffer.from(pdfBuffer);
    } finally {
      await browser.close();
    }
  }
}
