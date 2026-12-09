import { inject } from '@angular/core';
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, retry, throwError, timer } from 'rxjs';
import { ApiErrorService } from '../../services/api-error.service';

const transientStatuses = new Set([0, 502, 503, 504]);

// Extract server message from error response
function extractServerMessage(error: HttpErrorResponse): string | null {
  if (typeof error.error === 'string') {
    const isHtmlResponse = error.error.startsWith('<!DOCTYPE') ||
                           error.error.startsWith('<html') ||
                           error.error.includes('Too many');

    return isHtmlResponse
      ? 'Too many requests. Please wait a moment and try again.'
      : error.error;
  }

  if (typeof error.error?.message === 'string') {
    return error.error.message;
  }

  return null;
}

// Status code to message mapping
const ERROR_MESSAGES: Record<number, string> = {
  0: 'The server could not be reached. Check your connection and try again.',
  401: 'Your session has expired. Please sign in again.',
  403: 'You do not have permission to perform this action.',
  429: 'Too many requests. Wait a moment, then try again.',
};

// Get user-friendly error message based on status code
function getUserFriendlyMessage(status: number, serverMessage: string | null): string {
  if (serverMessage) {
    return serverMessage;
  }

  if (ERROR_MESSAGES[status]) {
    return ERROR_MESSAGES[status];
  }

  if (status >= 500) {
    return 'The service is having trouble. Your current screen is still available; please try again shortly.';
  }

  return `The request could not be completed (HTTP ${status}).`;
}

// Handle HTTP error and show user-friendly message
function handleHttpError(error: HttpErrorResponse, apiErrors: ApiErrorService): void {
  const shouldShowError = error.status === 0 || error.status >= 400;

  if (!shouldShowError) {
    return;
  }

  const serverMessage = extractServerMessage(error);
  const message = getUserFriendlyMessage(error.status, serverMessage);
  const requestId = typeof error.error?.requestId === 'string' ? ` (Ref: ${error.error.requestId})` : '';

  apiErrors.show(`${message}${requestId}`);
}

export const ApiResilienceInterceptor: HttpInterceptorFn = (req, next) => {
  const apiErrors = inject(ApiErrorService);
  const canRetry = req.method === 'GET';
  const response$ = next(req);

  const retried$ = canRetry
    ? response$.pipe(retry({
        count: 1,
        delay: (error: unknown) => {
          const isRetryable = error instanceof HttpErrorResponse &&
                              transientStatuses.has(error.status);
          return isRetryable ? timer(500) : throwError(() => error);
        },
      }))
    : response$;

  return retried$.pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse) {
        handleHttpError(error, apiErrors);
      }
      return throwError(() => error);
    }),
  );
};
