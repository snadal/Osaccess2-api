import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
  UnauthorizedException,
  BadRequestException,
  NotFoundException,
  ConflictException,
  ServiceUnavailableException,
  InternalServerErrorException,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { PostHttpLogUseCase } from '../commands/post-http-log/post-http-log.use-case';
import { PostHttpLogDto } from '../commands/post-http-log/post-http-log.dto';
import { ConsoleLoggerUseCase } from '../console-logger/console-logger.use-case';
import axios from 'axios';

@Catch()
export class LoggingExceptionFilter implements ExceptionFilter {
  constructor(
    private readonly postHttpLogUseCase: PostHttpLogUseCase,
    private readonly logger: ConsoleLoggerUseCase,
  ) {}

  async catch(exception: unknown, host: ArgumentsHost) {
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

      function isKnownException(error: any): boolean {
        return (
          error instanceof UnauthorizedException ||
          error instanceof BadRequestException ||
          error instanceof NotFoundException ||
          error instanceof ConflictException ||
          error instanceof ServiceUnavailableException
        );
      }

      // Logger.
      const tenantId = headers['x-tenant-id'] as string;
      const logger = new Logger(tenantId);
      logger.error(
        `${method} ${urlWithoutQuery} ${status}\n` +
          `Error: ${exceptionResponse}`,
      );

      if (isKnownException(exception)) {
        this.logger.warn(
          '',
          `${method} ${urlWithoutQuery} ${status}\n` +
            `Error: ${exceptionResponse}`,
        );
      } else {
        this.logger.error(
          '',
          `${method} ${urlWithoutQuery} ${status}\n` +
            `Error: ${exceptionResponse}\n` +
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
        source = headers['user-agent'] as string;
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

      function isReportException(error: any): boolean {
        return (
          error instanceof ServiceUnavailableException ||
          error instanceof InternalServerErrorException
        );
      }

      try {
        await axios.post('http://localhost:4000/log', {
          requestId: requestId,
          tenant: tenantId,
          source: source,
          userId: (user as any)?.id.toString() ?? 'null',
          userRole: (user as any)?.role.toString() ?? 'null',
          userName: (user as any)?.name.toString() ?? 'null',
          userEmail: (user as any)?.email.toString() ?? 'null',
          level: 'error',
          method: `${method}`,
          path: `${urlWithoutQuery}`,
          statusCode: `${status}`,
          message: `${exceptionResponse}`,
          /* trace: isKnownException(exception) ? undefined : exception.stack,
          ...postHttpLogDto, */
          timestamp: new Date().toISOString(),
        });
      } catch (err) {
        this.logger.error('Could not send log to consumer:', err.message);
      }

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
