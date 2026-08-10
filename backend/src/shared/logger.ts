const logWithTimestamp = (level: string, message: string, data?: any) => {
  const timestamp = new Date().toISOString();
  const prefix = `[${timestamp}] [${level}]`;

  if (data) {
    console.log(`${prefix} ${message}`, data);
  } else {
    console.log(`${prefix} ${message}`);
  }
};

export const logger = {
  info: (message: string, data?: any) => logWithTimestamp('INFO', message, data),
  warn: (message: string, data?: any) => logWithTimestamp('WARN', message, data),
  error: (message: string, data?: any) => logWithTimestamp('ERROR', message, data),
  debug: (message: string, data?: any) => logWithTimestamp('DEBUG', message, data),
};
