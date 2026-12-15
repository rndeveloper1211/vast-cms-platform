export const logger = {
  info(scope: string, message: string): void {
    if (__DEV__) {
      console.log(`[${scope}] ${message}`);
    }
  },

  warn(scope: string, message: string): void {
    if (__DEV__) {
      console.warn(`[${scope}] ${message}`);
    }
  },

  error(scope: string, message: string): void {
    if (__DEV__) {
      console.error(`[${scope}] ${message}`);
    }
  },
};