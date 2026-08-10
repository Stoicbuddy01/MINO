import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { logger } from '@shared/logger';

// Create temp directory if it doesn't exist
const tempDir = path.join(process.cwd(), 'temp-uploads');
if (!fs.existsSync(tempDir)) {
  fs.mkdirSync(tempDir, { recursive: true });
}

// Configure multer
export const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, tempDir);
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
      const ext = path.extname(file.originalname);
      cb(null, file.fieldname + '-' + uniqueSuffix + ext);
    },
  }),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
  fileFilter: (req, file, cb) => {
    const allowedMimes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];

    if (!allowedMimes.includes(file.mimetype)) {
      cb(new Error(`File type not supported. Allowed types: PDF, DOCX`));
    } else {
      cb(null, true);
    }
  },
});

// Clean up temporary file
export const cleanupTempFile = (filePath: string): void => {
  fs.unlink(filePath, (err) => {
    if (err && err.code !== 'ENOENT') {
      logger.warn(`Failed to delete temporary file: ${filePath}`, err);
    } else if (!err) {
      logger.debug(`Deleted temporary file: ${filePath}`);
    }
  });
};
