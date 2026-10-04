const NOISY_INFO_PATTERNS = [
  '→ get',
  '[jobsv2service]',
  '[applicationworkspaceservice]',
  '[pie',
  '[contextbuilderaggregator]',
  '→ post /api/jobs-v2',
];

const logWithTimestamp = (level: string, message: string, data?: unknown) => {
  const timestamp = new Date().toISOString();
  const prefix = `[${timestamp}] [${level}]`;
  const normalizedMessage = message.toLowerCase();

  // Filter out noisy backend logs unless they pertain to 'dsa' or are errors
  if (
    level === 'INFO' &&
    !normalizedMessage.includes('dsa') &&
    !normalizedMessage.includes('server running') &&
    NOISY_INFO_PATTERNS.some((pattern) => normalizedMessage.includes(pattern))
  ) {
    return;
  }

  if (data !== undefined) {
    console.log(`${prefix} ${message}`, data);
  } else {
    console.log(`${prefix} ${message}`);
  }
};

export const logger = {
  info: (message: string, data?: unknown) => logWithTimestamp('INFO', message, data),
  warn: (message: string, data?: unknown) => logWithTimestamp('WARN', message, data),
  error: (message: string, data?: unknown) => logWithTimestamp('ERROR', message, data),
  debug: (message: string, data?: unknown) => logWithTimestamp('DEBUG', message, data),
};
