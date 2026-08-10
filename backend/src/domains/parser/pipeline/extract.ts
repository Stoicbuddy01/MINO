import { PDFParse } from 'pdf-parse';
import * as mammoth from 'mammoth';
import { logger } from '@shared/logger';

export interface ExtractedText {
  text: string;
  format: 'pdf' | 'docx';
}

export const extractStage = async (
  fileBuffer: Buffer,
  mimeType: string
): Promise<ExtractedText> => {
  try {
    if (mimeType === 'application/pdf') {
      return await extractPdf(fileBuffer);
    } else if (
      mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ) {
      return await extractDocx(fileBuffer);
    } else {
      throw new Error(`Unsupported file type: ${mimeType}`);
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    logger.error('Extract stage failed', error);
    throw new Error(`Failed to extract text: ${message}`);
  }
};

const extractPdf = async (buffer: Buffer): Promise<ExtractedText> => {
  const parser = new PDFParse({ data: buffer });
  try {
    const data = await parser.getText();
    return {
      text: data.text,
      format: 'pdf',
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`PDF extraction failed: ${message}`);
  } finally {
    await parser.destroy();
  }
};

const extractDocx = async (buffer: Buffer): Promise<ExtractedText> => {
  try {
    const result = await mammoth.extractRawText({ buffer });
    return {
      text: result.value,
      format: 'docx',
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`DOCX extraction failed: ${message}`);
  }
};
