// src/core/error-handling/error-handler.ts - Error handling system

function setMessage(message: string, type: 'info' | 'success' | 'warning' | 'error' | 'critical' = 'info') {
    // Basic implementation that logs to console if UI is not available
    // In a real implementation, this would update a UI element
    console.log(`[USER MESSAGE - ${type.toUpperCase()}] ${message}`);
    // You might want to integrate this with your UI notification system
    const messageElement = document.getElementById('message-area');
    if (messageElement) {
        messageElement.textContent = message;
        messageElement.className = `message ${type}`;
        // clear after some time
        setTimeout(() => {
             if (messageElement.textContent === message) {
                 messageElement.textContent = '';
                 messageElement.className = 'message';
             }
        }, 5000);
    }
}

export enum ErrorSeverity {
  INFO = 'info',
  WARNING = 'warning',
  ERROR = 'error',
  CRITICAL = 'critical'
}

export enum ErrorCode {
    API_KEY_MISSING = 'API_KEY_MISSING',
    UNKNOWN = 'UNKNOWN'
}

export interface AppErrorType {
  message: string;
  severity: ErrorSeverity;
  timestamp: Date;
  context?: Record<string, any>;
  originalError?: Error;
  userMessage?: string;
  code?: string;
}

// We name it AppError (class) to match the import usage in other files
export class AppError extends Error implements AppErrorType {
    public severity: ErrorSeverity;
    public timestamp: Date;
    public context?: Record<string, any>;
    public originalError?: Error;
    public userMessage?: string;
    public code?: string;

    constructor(codeOrMessage: string | ErrorCode, message?: string, userMessage?: string) {
        super(message || codeOrMessage);
        this.code = message ? codeOrMessage : ErrorCode.UNKNOWN;
        this.severity = ErrorSeverity.ERROR;
        this.timestamp = new Date();
        this.userMessage = userMessage || this.message;
    }
}


class ErrorHandler {
  private errors: AppErrorType[] = [];
  private maxErrors = 100;
  private errorListeners: Set<(error: AppErrorType) => void> = new Set();

  /**
   * Handle an application error with user notification
   */
  public handle(
    error: Error | string | AppError,
    severity: ErrorSeverity = ErrorSeverity.ERROR,
    context?: Record<string, any>
  ): AppErrorType {
    const appError: AppErrorType = {
      message: error instanceof Error ? error.message : String(error),
      severity,
      timestamp: new Date(),
      context,
      originalError: error instanceof Error ? error : undefined,
      userMessage: this.getUserFriendlyMessage(error, context)
    };

    // Log to console
    this.logError(appError);

    // Store error
    this.errors.push(appError);
    if (this.errors.length > this.maxErrors) {
      this.errors.shift();
    }

    // Notify listeners
    this.notifyListeners(appError);

    // Show user notification
    this.showNotification(appError);

    // Send to analytics/monitoring (if configured)
    this.reportToMonitoring(appError);

    return appError;
  }

  /**
   * Wrap async functions with error handling
   */
  public async wrapAsync<T>(
    fn: () => Promise<T>,
    context?: Record<string, any>
  ): Promise<T | null> {
    try {
      return await fn();
    } catch (error) {
      this.handle(error as Error, ErrorSeverity.ERROR, context);
      return null;
    }
  }

  /**
   * Wrap sync functions with error handling
   */
  public wrapSync<T>(
    fn: () => T,
    context?: Record<string, any>
  ): T | null {
    try {
      return fn();
    } catch (error) {
      this.handle(error as Error, ErrorSeverity.ERROR, context);
      return null;
    }
  }

  private getUserFriendlyMessage(
    error: Error | string | AppError,
    context?: Record<string, any>
  ): string {
    const errorMsg = error instanceof Error ? error.message : String(error);

    // Map technical errors to user-friendly messages
    const errorMappings: Record<string, string> = {
      'Failed to fetch': 'Network error. Please check your internet connection.',
      'NetworkError': 'Unable to connect to the server. Please try again.',
      'QuotaExceededError': 'Storage limit exceeded. Please clear some data.',
      'TypeError': 'An unexpected error occurred. Please refresh the page.',
    };

    for (const [key, message] of Object.entries(errorMappings)) {
      if (errorMsg.includes(key)) {
        return message;
      }
    }

    return context?.operation
      ? `Failed to ${context.operation}. Please try again.`
      : 'An unexpected error occurred.';
  }

  private logError(error: AppErrorType): void {
    const logMethod = {
      [ErrorSeverity.INFO]: console.info,
      [ErrorSeverity.WARNING]: console.warn,
      [ErrorSeverity.ERROR]: console.error,
      [ErrorSeverity.CRITICAL]: console.error
    }[error.severity];

    logMethod(
      `[${error.severity.toUpperCase()}] ${error.message}`,
      error.context,
      error.originalError
    );
  }

  private showNotification(error: AppErrorType): void {
    const icons = {
      [ErrorSeverity.INFO]: 'ℹ️',
      [ErrorSeverity.WARNING]: '⚠️',
      [ErrorSeverity.ERROR]: '❌',
      [ErrorSeverity.CRITICAL]: '🚨'
    };

    setMessage(
      `${icons[error.severity]} ${error.userMessage || error.message}`,
      error.severity
    );

    // For critical errors, offer recovery options
    if (error.severity === ErrorSeverity.CRITICAL) {
      this.showRecoveryDialog(error);
    }
  }

  private showRecoveryDialog(error: AppErrorType): void {
    const shouldReload = confirm(
      `A critical error occurred: ${error.userMessage}\n\n` +
      'Would you like to reload the application?'
    );

    if (shouldReload) {
      window.location.reload();
    }
  }

  private notifyListeners(error: AppErrorType): void {
    this.errorListeners.forEach(listener => {
      try {
        listener(error);
      } catch (e) {
        console.error('Error in error listener:', e);
      }
    });
  }

  private reportToMonitoring(error: AppErrorType): void {
    // Integrate with monitoring service (Sentry, LogRocket, etc.)
    const w = window as any;
    if (w.sentry) {
      w.sentry.captureException(error.originalError || new Error(error.message), {
        level: error.severity,
        extra: error.context
      });
    }
  }

  public subscribe(listener: (error: AppErrorType) => void): () => void {
    this.errorListeners.add(listener);
    return () => this.errorListeners.delete(listener);
  }

  public getRecentErrors(count: number = 10): AppErrorType[] {
    return this.errors.slice(-count);
  }

  public clearErrors(): void {
    this.errors = [];
  }
}

export const errorHandler = new ErrorHandler();

// Export the handle function for simpler usage
export const handleError = (error: Error | string | AppError, severity?: ErrorSeverity, context?: Record<string, any>) => errorHandler.handle(error, severity, context);

// Global error handlers
window.addEventListener('error', (event) => {
  errorHandler.handle(
    event.error || event.message,
    ErrorSeverity.ERROR,
    { type: 'uncaught', filename: event.filename, lineno: event.lineno }
  );
});

window.addEventListener('unhandledrejection', (event) => {
  errorHandler.handle(
    event.reason,
    ErrorSeverity.ERROR,
    { type: 'unhandled-promise' }
  );
});
