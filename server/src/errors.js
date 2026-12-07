export class AppError extends Error {
  constructor(code, message, status, retryable = false, cause) {
    super(message, { cause });
    this.name = 'AppError';
    this.code = code;
    this.status = status;
    this.retryable = retryable;
  }
}

export function errorEnvelope(error) {
  const known = error instanceof AppError;
  return {
    status: known ? error.status : 500,
    body: {
      ok: false,
      error: {
        code: known ? error.code : 'INTERNAL_ERROR',
        message: known ? error.message : 'Something went wrong. Please try again.',
        retryable: known ? error.retryable : true
      }
    }
  };
}
