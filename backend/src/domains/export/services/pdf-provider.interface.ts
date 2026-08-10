export interface PdfProvider {
  generate(html: string): Promise<Buffer>;
}
