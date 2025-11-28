export enum ErrorCode {
  API_KEY_MISSING = 'API_KEY_MISSING',
  API_KEY_INVALID = 'API_KEY_INVALID',
  API_QUOTA_EXCEEDED = 'API_QUOTA_EXCEEDED',
  NETWORK_ERROR = 'NETWORK_ERROR',
  INVALID_INPUT = 'INVALID_INPUT',
  UNKNOWN_ERROR = 'UNKNOWN_ERROR',
}

export class AppError extends Error {
  constructor(
    public code: ErrorCode,
    public userMessage: string,
    public technicalMessage?: string
  ) {
    super(userMessage);
    this.name = 'AppError';
  }
}

export function handleError(error: unknown): AppError {
  if (error instanceof AppError) return error;

  const message = String((error as any)?.message || error);

  if (message.includes('API key') || message.includes('No API key')) {
    return new AppError(
      ErrorCode.API_KEY_MISSING,
      'Please configure your Gemini API key in Advanced Settings.',
      message
    );
  }

  if (message.includes('403') || message.includes('permission')) {
    return new AppError(
      ErrorCode.API_KEY_INVALID,
      'Invalid API key. Please check your configuration in Settings.',
      message
    );
  }

  if (message.includes('quota') || message.includes('limit') || message.includes('429')) {
    return new AppError(
      ErrorCode.API_QUOTA_EXCEEDED,
      'API quota exceeded. Please try again later.',
      message
    );
  }

  if (message.includes('network') || message.includes('fetch') || message.includes('Failed to fetch')) {
    return new AppError(
      ErrorCode.NETWORK_ERROR,
      'Network error. Please check your connection.',
      message
    );
  }

  return new AppError(
    ErrorCode.UNKNOWN_ERROR,
    'An unexpected error occurred. Please try again.',
    message
  );
}
