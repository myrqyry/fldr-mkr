import { IS_DEVELOPMENT } from './constants';

// Logging utility
export const logger = {
  log: (...args: any[]) => IS_DEVELOPMENT && console.log(...args),
  error: (...args: any[]) => console.error(...args), // Always log errors
  warn: (...args: any[]) => IS_DEVELOPMENT && console.warn(...args),
};
