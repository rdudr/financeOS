export interface AppError {
  code: string;
  message: string;
  details?: any;
  statusCode?: number;
}

export function handleApiError(error: unknown, context: string): AppError {
  let appError: AppError;

  if (error instanceof TypeError && error.message.toLowerCase().includes('fetch')) {
    appError = {
      code: 'NETWORK_ERROR',
      message: 'No internet connection. Please check your network and try again.',
      details: error,
      statusCode: 0
    };
  } else if (error instanceof Response) {
    const statusCode = error.status;
    if (statusCode >= 500) {
      appError = { code: 'SERVER_ERROR', message: 'Server is temporarily unavailable. Please try again later.', statusCode };
    } else if (statusCode === 401) {
      appError = { code: 'AUTH_ERROR', message: 'Session expired. Please log in again.', statusCode };
    } else if (statusCode === 400) {
      appError = { code: 'VALIDATION_ERROR', message: 'Invalid data. Please check your input and try again.', statusCode };
    } else {
      appError = { code: 'HTTP_ERROR', message: `Request failed with status ${statusCode}`, statusCode };
    }
  } else if (error instanceof Error) {
    appError = { code: 'UNKNOWN_ERROR', message: error.message || 'An unexpected error occurred.', details: error };
  } else {
    appError = { code: 'UNKNOWN_ERROR', message: 'An unexpected error occurred.', details: error };
  }

  console.error(`[${context}] ${appError.code}:`, appError.details || error);
  return appError;
}

export function isRetryableError(error: AppError): boolean {
  return ['NETWORK_ERROR', 'SERVER_ERROR', 'TIMEOUT_ERROR'].includes(error.code);
}
