import { HttpInterceptorFn, HttpErrorResponse, HttpRequest, HttpHandlerFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, retry, throwError, timer } from 'rxjs';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';

// Error messages mapping
const ERROR_MESSAGES: Record<string, string> = {
  RATE_LIMITED: 'Too many requests. Please wait a moment and try again.',
  INVALID_TOKEN: 'Your session has expired. Please sign in again.',
  VALIDATION_ERROR: 'Please check your input and try again.',
  DUPLICATE_RESOURCE: 'This item already exists.',
  DATABASE_UNAVAILABLE: 'Service temporarily unavailable. Please try again shortly.',
  NETWORK_ERROR: 'Network connection lost. Please check your internet connection.',
  TIMEOUT_ERROR: 'Request took too long. Please try again.',
  UNKNOWN_ERROR: 'Something went wrong. Please try again later.'
};

// Determine if error is retryable
function isRetryable(error: HttpErrorResponse): boolean {
  // Retry on network errors, timeouts, and 5xx server errors (except 501, 505)
  return (
    error.status === 0 || // Network error
    error.status === 408 || // Request Timeout
    error.status === 429 || // Rate limit (with backoff)
    (error.status >= 500 && error.status !== 501 && error.status !== 505)
  );
}

// Get retry delay based on attempt number and error type
function getRetryDelay(attempt: number, error: HttpErrorResponse): number {
  if (error.status === 429) {
    // Exponential backoff for rate limiting: 2s, 4s, 8s
    return Math.min(2000 * Math.pow(2, attempt), 8000);
  }
  // Linear backoff for other errors: 1s, 2s, 3s
  return 1000 * (attempt + 1);
}

export const httpErrorInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn
) => {
  const router = inject(Router);
  let retryCount = 0;
  const maxRetries = 3;

  return next(req).pipe(
    retry({
      count: maxRetries,
      delay: (error: HttpErrorResponse) => {
        if (!isRetryable(error) || retryCount >= maxRetries) {
          throw error;
        }

        retryCount++;
        const delay = getRetryDelay(retryCount - 1, error);

        console.log(`[HTTP] Retrying request (${retryCount}/${maxRetries}) after ${delay}ms`, {
          url: req.url,
          status: error.status,
          message: error.message
        });

        return timer(delay);
      }
    }),
    catchError((error: HttpErrorResponse) => {
      console.error('[HTTP] Request failed:', {
        url: req.url,
        method: req.method,
        status: error.status,
        error: error.error,
        retries: retryCount
      });

      // Handle different error types
      if (error.status === 0) {
        // Network error
        showErrorToast(
          'Connection Error',
          ERROR_MESSAGES.NETWORK_ERROR,
          'error'
        );
      } else if (error.status === 401) {
        // Unauthorized - redirect to login
        const errorCode = error.error?.code;
        const message = errorCode === 'INVALID_TOKEN'
          ? ERROR_MESSAGES.INVALID_TOKEN
          : 'Please sign in to continue.';

        showErrorToast('Authentication Required', message, 'warning');

        // Clear token and redirect to login
        localStorage.removeItem('token');
        router.navigate(['/login'], {
          queryParams: { returnUrl: router.url }
        });
      } else if (error.status === 403) {
        // Forbidden
        showErrorToast(
          'Access Denied',
          'You don\'t have permission to perform this action.',
          'error'
        );
      } else if (error.status === 404) {
        // Not found
        showErrorToast(
          'Not Found',
          'The requested resource was not found.',
          'error'
        );
      } else if (error.status === 429) {
        // Rate limited
        showErrorToast(
          'Too Many Requests',
          ERROR_MESSAGES.RATE_LIMITED,
          'warning'
        );
      } else if (error.status >= 500) {
        // Server error
        const errorCode = error.error?.code;
        const message = errorCode && ERROR_MESSAGES[errorCode]
          ? ERROR_MESSAGES[errorCode]
          : 'Server error. Our team has been notified.';

        showErrorToast('Server Error', message, 'error');
      } else if (error.status >= 400) {
        // Client error (400-499)
        const errorMessage = extractErrorMessage(error);
        showErrorToast('Request Failed', errorMessage, 'error');
      } else {
        // Unknown error
        showErrorToast(
          'Unexpected Error',
          ERROR_MESSAGES.UNKNOWN_ERROR,
          'error'
        );
      }

      return throwError(() => error);
    })
  );
};

// Extract user-friendly error message from response
function extractErrorMessage(error: HttpErrorResponse): string {
  // Try to get message from error response
  if (error.error) {
    // If error.error is a string (HTML or plain text)
    if (typeof error.error === 'string') {
      // Check if it's HTML (rate limit HTML response)
      if (error.error.startsWith('<!DOCTYPE') || error.error.startsWith('<html')) {
        return ERROR_MESSAGES.RATE_LIMITED;
      }
      return error.error;
    }

    // If error.error is an object with message
    if (error.error.message) {
      return error.error.message;
    }

    // If error.error has a code, map it to friendly message
    if (error.error.code && ERROR_MESSAGES[error.error.code]) {
      return ERROR_MESSAGES[error.error.code];
    }

    // If error.error has validation details
    if (error.error.details && Array.isArray(error.error.details)) {
      const fields = error.error.details.map((d: any) => d.field).join(', ');
      return `Invalid input for: ${fields}`;
    }
  }

  // Fallback to status text or generic message
  return error.statusText || ERROR_MESSAGES.UNKNOWN_ERROR;
}

// Show user-friendly toast notification
function showErrorToast(
  title: string,
  message: string,
  icon: 'success' | 'error' | 'warning' | 'info'
): void {
  Swal.fire({
    icon,
    title,
    text: message,
    toast: true,
    position: 'top-end',
    showConfirmButton: false,
    timer: 5000,
    timerProgressBar: true,
    didOpen: (toast) => {
      toast.addEventListener('mouseenter', Swal.stopTimer);
      toast.addEventListener('mouseleave', Swal.resumeTimer);
    }
  });
}
