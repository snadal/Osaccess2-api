import {
  ArgumentsHost,
  BadRequestException,
  Catch,
  ConflictException,
  ExceptionFilter,
  ForbiddenException,
  HttpException,
  HttpStatus,
  InternalServerErrorException,
  NotFoundException,
  ServiceUnavailableException,
  UnauthorizedException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { HTTP_LOG_DIRECTION_ENUM } from 'src/modules/core/observability/http-logs/entities/http-log.entity';

import { CreateHttpLogDto } from '../../../modules/core/observability/http-logs/use-cases/create-http-log/create-http-log.dto';
import { CreateHttpLogUseCase } from '../../../modules/core/observability/http-logs/use-cases/create-http-log/create-http-log.use-case';
import { ConsoleLoggerService } from '../console-logger/console-logger.service';

/**
 * Interface for RFC 7807 Problem Details format
 * Provides a standardized way to represent error information in HTTP responses
 */
interface ProblemDetails {
  type: string;
  title: string;
  status: number;
  detail: string;
  instance: string;
  traceId?: string;
  errors?: Record<string, string[]>;
  extensions?: Record<string, unknown>;
}

/**
 * Determines if an exception is a known HTTP exception that should be logged as warning
 * These are expected exceptions that don't require error-level logging
 */
function isKnownException(error: any): boolean {
  return (
    error instanceof UnauthorizedException ||
    error instanceof BadRequestException ||
    error instanceof NotFoundException ||
    error instanceof ConflictException ||
    error instanceof ForbiddenException ||
    error instanceof UnprocessableEntityException ||
    error instanceof ServiceUnavailableException
  );
}

/**
 * Determines if an exception should be reported as a service issue
 * These exceptions indicate system problems that need immediate attention
 */
function isReportException(error: any): boolean {
  return (
    error instanceof ServiceUnavailableException ||
    error instanceof InternalServerErrorException
  );
}

/**
 * Maps HTTP status codes to RFC 7807 problem types
 * Provides standardized error type identifiers for API consumers
 */
function getProblemType(status: number): string {
  const typeMap: Record<number, string> = {
    400: 'bad-request',
    401: 'authentication-error',
    403: 'authorization-error',
    404: 'not-found',
    409: 'resource-conflict',
    422: 'validation-error',
    429: 'rate-limit-exceeded',
    500: 'internal-server-error',
    502: 'bad-gateway',
    503: 'service-unavailable',
  };
  return typeMap[status] || 'unknown-error';
}

/**
 * Maps HTTP status codes to human-readable problem titles
 * Provides clear, user-friendly error descriptions
 */
function getProblemTitle(status: number): string {
  const titleMap: Record<number, string> = {
    400: 'Bad Request',
    401: 'Authentication Error',
    403: 'Authorization Error',
    404: 'Resource Not Found',
    409: 'Resource Conflict',
    422: 'Validation Error',
    429: 'Rate Limit Exceeded',
    500: 'Internal Server Error',
    502: 'Bad Gateway',
    503: 'Service Unavailable',
  };
  return titleMap[status] || 'Unknown Error';
}

/**
 * Extracts and formats the problem detail from exception response
 * Handles various response formats: strings, arrays, objects
 * Follows RFC 7807 specification for the detail field
 */
function getProblemDetail(errorResponse: any): string {
  if (typeof errorResponse === 'string') {
    return errorResponse;
  }
  if (typeof errorResponse === 'object') {
    // Handle direct array of messages (validation errors)
    if (Array.isArray(errorResponse)) {
      return errorResponse.join('; ');
    }
    // Handle nested message arrays (standard validation format)
    if (Array.isArray(errorResponse.message)) {
      return errorResponse.message.join('; ');
    }
    // Handle single message strings
    if (errorResponse.message) {
      return errorResponse.message;
    }
    // Handle nested error objects
    if (errorResponse.error) {
      return errorResponse.error;
    }
  }
  return 'An unexpected error occurred';
}

/**
 * Formats validation error messages into RFC 7807 errors structure
 * Parses different validation error formats and groups them by field
 * Supports both "property fieldName should not exist" and "field: error" formats
 */
function formatValidationErrors(messages: string[]): Record<string, string[]> {
  const errors: Record<string, string[]> = {};
  messages.forEach(message => {
    // Handle "property fieldName should not exist" format (forbidden properties)
    const propertyMatch = message.match(
      /^property\s+(\w+)\s+should not exist$/,
    );
    if (propertyMatch) {
      const [, field] = propertyMatch;
      if (!errors[field]) {
        errors[field] = [];
      }
      errors[field].push('should not exist');
    } else {
      // Handle other validation error formats like "field: error"
      const match = message.match(/^(\w+):\s*(.+)$/);
      if (match) {
        const [, field, error] = match;
        if (!errors[field]) {
          errors[field] = [];
        }
        errors[field].push(error);
      }
    }
  });
  return errors;
}

/**
 * Global Exception Filter for comprehensive error handling
 *
 * Responsibilities:
 * - Formats error responses according to RFC 7807 Problem Details standard
 * - Logs exceptions with appropriate severity levels (warn/error)
 * - Creates HTTP logs for monitoring and debugging purposes
 * - Handles validation errors with structured field-level details
 * - Provides trace IDs for distributed request correlation
 * - Manages service availability and error propagation
 */
@Catch(HttpException, Error)
export class LoggingExceptionFilter implements ExceptionFilter {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly createHttpLogUseCase: CreateHttpLogUseCase,
  ) {}

  async catch(exception: any, host: ArgumentsHost): Promise<void> {
    try {
      const startTime = Date.now();
      const ctx = host.switchToHttp();
      const request = ctx.getRequest();
      const response = ctx.getResponse();

      // Extract request and error context
      const requestContext = this.extractRequestContext(request);
      const errorContext = this.extractErrorContext(exception);

      // Log exception with appropriate severity level
      this.logException(requestContext, errorContext, exception);

      // Create and send RFC 7807 compliant error response
      const problemDetails = this.createProblemDetails(
        requestContext,
        errorContext,
      );
      this.sendErrorResponse(response, problemDetails);

      // Handle logging persistence and service availability (include response body for debugging)
      await this.handleLoggingAndAvailability(
        requestContext,
        errorContext,
        exception,
        startTime,
        problemDetails,
      );
    } catch (error) {
      // Fallback error handling for internal filter errors
      this.handleInternalError(error);
    }
  }

  /**
   * Extracts request context information for logging and response formatting
   * Centralizes request data extraction logic
   */
  private extractRequestContext(request: any): any {
    const {
      method,
      url,
      query: _query,
      body,
      params: _params,
      ip,
      headers,
      user,
      traceId: requestTraceId,
    } = request;

    return {
      method,
      url,
      urlWithoutQuery: url.split('?')[0],
      query: _query,
      body,
      params: _params,
      ip,
      headers,
      user,
      traceId: requestTraceId,
    };
  }

  /**
   * Extracts error context from exception
   * Determines status code and message based on exception type
   */
  private extractErrorContext(exception: any): any {
    if (exception instanceof HttpException) {
      const statusCode = exception.getStatus();
      const exceptionResponse: any = exception.getResponse();
      const message =
        typeof exceptionResponse === 'string'
          ? exceptionResponse
          : exceptionResponse.message;

      return { statusCode, message, exceptionResponse };
    } else {
      return {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Internal server error',
        exceptionResponse: undefined,
      };
    }
  }

  /**
   * Logs exception with appropriate severity level
   * Uses warning for known exceptions, error for unexpected ones
   */
  private logException(
    requestContext: any,
    errorContext: any,
    exception: any,
  ): void {
    const { method, urlWithoutQuery } = requestContext;
    const { statusCode, message } = errorContext;

    if (isKnownException(exception)) {
      this.logger.warn(
        '',
        `${method} ${urlWithoutQuery} ${statusCode}\nError: ${message}`,
      );
    } else {
      this.logger.error(
        '',
        `${method} ${urlWithoutQuery} ${statusCode}\n` +
          `Error: ${message}\n` +
          `Exception: ${exception.stack}`,
      );
    }
  }

  /**
   * Creates RFC 7807 Problem Details response object
   * Formats error information according to standard specification
   */
  private createProblemDetails(
    requestContext: any,
    errorContext: any,
  ): ProblemDetails {
    const { url, traceId } = requestContext;
    const { statusCode, message, exceptionResponse } = errorContext;

    const problemType = getProblemType(statusCode);
    const problem: ProblemDetails = {
      type: `https://developers.osaccess.cloud/problems/${problemType}`,
      title: getProblemTitle(statusCode),
      status: statusCode,
      detail: getProblemDetail(message),
      instance: url,
      traceId,
    };

    if (
      typeof exceptionResponse === 'object' &&
      exceptionResponse?.extensions &&
      typeof exceptionResponse.extensions === 'object'
    ) {
      problem.extensions = exceptionResponse.extensions;
    }

    // Add structured validation errors if applicable
    if (
      (statusCode === HttpStatus.BAD_REQUEST ||
        statusCode === HttpStatus.UNPROCESSABLE_ENTITY) &&
      Array.isArray(message)
    ) {
      problem.errors = formatValidationErrors(message);
    }

    return problem;
  }

  /**
   * Sends RFC 7807 compliant error response to client
   * Sets appropriate headers and status code
   */
  private sendErrorResponse(response: any, problem: ProblemDetails): void {
    response.setHeader('Content-Type', 'application/problem+json');
    response.status(problem.status).json(problem);
  }

  /**
   * Handles logging persistence and service availability
   * Manages HTTP log creation and service unavailable exceptions
   */
  private async handleLoggingAndAvailability(
    requestContext: any,
    errorContext: any,
    exception: any,
    startTime: number,
    responseBody?: ProblemDetails,
  ): Promise<void> {
    // Handle service unavailable exceptions - don't attempt to save logs
    if (isReportException(exception)) {
      const { method, urlWithoutQuery } = requestContext;
      throw new ServiceUnavailableException(
        `${method} ${urlWithoutQuery} ${exception.message}`,
      );
    }

    // Persist HTTP log for monitoring and debugging
    try {
      const httpLogDto = this.createHttpLogDto(
        requestContext,
        errorContext,
        startTime,
        responseBody,
      );
      await this.createHttpLogUseCase.execute(httpLogDto);
    } catch (error) {
      const { method, urlWithoutQuery } = requestContext;
      throw new ServiceUnavailableException(
        `${method} ${urlWithoutQuery} ${error.message}`,
      );
    }
  }

  /**
   * Creates HTTP log DTO for persistence
   * Extracts all necessary information for audit and monitoring
   */
  private createHttpLogDto(
    requestContext: any,
    errorContext: any,
    startTime: number,
    responseBody?: ProblemDetails,
  ): CreateHttpLogDto {
    const { method, urlWithoutQuery, query, body, ip, headers, user, traceId } =
      requestContext;
    const { statusCode, message } = errorContext;

    return {
      method,
      direction: HTTP_LOG_DIRECTION_ENUM.INBOUND,
      url: urlWithoutQuery,
      statusCode,
      responseTime: Date.now() - startTime,
      userAgent: (headers['user-agent'] as string | undefined) || undefined,
      ipAddress: ip,
      requestBody: body ? JSON.stringify(body) : undefined,
      responseBody:
        responseBody !== null && responseBody !== undefined
          ? JSON.stringify(responseBody)
          : undefined,
      queryParams:
        query && Object.keys(query).length > 0
          ? JSON.stringify(query)
          : undefined,
      errorMessage: message,
      userId: this.extractUserId(user),
      apiKeyId: this.extractApiKeyId(user),
      traceId,
    };
  }

  /**
   * Extracts user ID from authenticated user context
   * Handles both JWT and API AccessKey authentication types
   */
  private extractUserId(user: any): number | undefined {
    if (!user) {
      return undefined;
    }
    return user.authType === 'apiaccess-key' ? undefined : user.id || undefined;
  }

  /**
   * Extracts API AccessKey ID from authenticated user context
   * Only applicable for API AccessKey authentication
   */
  private extractApiKeyId(user: any): number | undefined {
    if (!user) {
      return undefined;
    }
    return user.authType === 'apiaccess-key'
      ? user.apiKeyId || undefined
      : undefined;
  }

  /**
   * Handles internal filter errors
   * Provides fallback error handling to prevent application crashes
   */
  private handleInternalError(error: any): void {
    if (this.logger) {
      this.logger.error('Internal Log Exception Filter', error.message);
    } else {
      console.error('Internal Log Exception Filter:', error.message);
    }
  }
}
