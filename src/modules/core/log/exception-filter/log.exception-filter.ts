import {
  ArgumentsHost,
  BadRequestException,
  Catch,
  ConflictException,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  InternalServerErrorException,
  NotFoundException,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { PostHttpLogDto } from 'src/modules/core/log/commands/post-http-log/post-http-log.dto';
import { PostHttpLogUseCase } from 'src/modules/core/log/commands/post-http-log/post-http-log.use-case';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';

@Catch()
export class LoggingExceptionFilter implements ExceptionFilter {
  constructor(
    private readonly postHttpLogUseCase: PostHttpLogUseCase,
    private readonly logger: ConsoleLoggerUseCase,
  ) {}

  async catch(exception: unknown, host: ArgumentsHost): Promise<void> {
    try {
      const now = Date.now();
      const ctx = host.switchToHttp();
      const request = ctx.getRequest<Request>();
      const response = ctx.getResponse<Response>();

      const { method, url, query, body, params, ip, headers, user, requestId } =
        request;

      // Si la excepción es de tipo HttpException, usa su status y su respuesta
      const status =
        exception instanceof HttpException
          ? exception.getStatus()
          : HttpStatus.INTERNAL_SERVER_ERROR;

      const exceptionResponse =
        exception instanceof HttpException
          ? exception.getResponse()
          : 'Internal server error';

      const urlWithoutQuery = url.split('?')[0];
      const responseData = response.locals?.data || null;

      const isKnownException = (error: any): boolean => {
        return (
          error instanceof UnauthorizedException ||
          error instanceof BadRequestException ||
          error instanceof NotFoundException ||
          error instanceof ConflictException ||
          error instanceof ServiceUnavailableException
        );
      };

      // Logger - Solo un log según el tipo de excepción
      if (isKnownException(exception)) {
        this.logger.warn(
          'LoggingExceptionFilter',
          `${method} ${urlWithoutQuery} ${status}\n` +
            `Error: ${typeof exceptionResponse === 'string' ? exceptionResponse : JSON.stringify(exceptionResponse)}`,
        );
      } else {
        this.logger.error(
          'LoggingExceptionFilter',
          `${method} ${urlWithoutQuery} ${status}\n` +
            `Error: ${typeof exceptionResponse === 'string' ? exceptionResponse : JSON.stringify(exceptionResponse)}\n` +
            `Exception: ${exception instanceof Error ? exception.stack : 'Unknown error'}`,
        );
      }

      // Calculate source.
      // if the request is from the web-client, mobile-app or external-service
      let source: string = null;
      if (headers['x-source-id']) {
        source = headers['x-source-id'] as string;
      }
      if (headers['user-agent']) {
        source = headers['user-agent'];
      }

      const postHttpLogDto: PostHttpLogDto = {
        requestId: requestId,
        direction: 'incoming',
        source: source,
        //userOrigin: user?.origin ?? null, //TODO: Implement origin for cross token from OSAdmin. eg. 'osadmin', 'osaccess'.
        userId: (user as any)?.id ?? null,
        userRole: (user as any)?.role ?? null,
        userName: (user as any)?.name ?? null,
        userEmail: (user as any)?.email ?? null,
        method,
        statusCode: status,
        message:
          typeof exceptionResponse === 'string'
            ? exceptionResponse
            : JSON.stringify(exceptionResponse),
        exception: isKnownException(exception)
          ? null
          : exception instanceof Error
            ? exception.stack
            : null, // Only log stack if it is not a known exception.
        url: urlWithoutQuery,
        headers,
        params,
        query,
        body,
        response: responseData,
        ip,
        responseTime: `${Date.now() - now}ms`,
      };

      // Build the response, adding the requestId
      response.status(status).json({
        requestId: request.headers['x-request-id'] || requestId || null, // here we assume that the ID arrives in header or we generate it before
        statusCode: status,
        path: request.url,
        timestamp: new Date().toISOString(),
        error:
          typeof exceptionResponse === 'string'
            ? { message: exceptionResponse }
            : exceptionResponse,
      });

      const isReportException = (error: any): boolean => {
        return (
          error instanceof ServiceUnavailableException ||
          error instanceof InternalServerErrorException
        );
      };

      // If service is unavailable, do not try to save log on tenant.
      if (isReportException(exception)) {
        // Do not save log.
        throw new ServiceUnavailableException(
          `${method} ${urlWithoutQuery} ${exception instanceof Error ? exception.message : 'Unknown error'}`,
        );
      }

      // Create log in background (non-blocking).
      this.postHttpLogUseCase.execute(postHttpLogDto).catch(error => {
        // NOTE: If request has not token, an UnauthorizedException will be thrown.
        // And if the Tenant has not initialized, the Log will not be saved triggering an ServiceUnavailableException.
        this.logger.error('Error saving log:', error.message);
      });
    } catch (error) {
      // Nothing to do yet.
      // If propagates the error, it will be caught by the global exception filter stopping the application.

      this.logger.error('Internal Log Exception Filter', error.message);

      // Report to OSAdmin.
      //TODO.

      // Send email to admin.
    }
  }
}
