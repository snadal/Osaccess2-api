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

  async catch(exception: any, host: ArgumentsHost) {
    try {
      const now = Date.now();
      const ctx = host.switchToHttp();
      const request = ctx.getRequest();
      const response = ctx.getResponse();

      const { method, url, query, body, params, ip, headers, user } = request;

      let statusCode: number;
      let message: any;

      if (exception instanceof HttpException) {
        statusCode = exception.getStatus();
        const exceptionResponse: any = exception.getResponse();
        message =
          typeof exceptionResponse === 'string'
            ? exceptionResponse
            : exceptionResponse.message; //JSON.stringify(exceptionResponse, null, 0);
      } else {
        statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
        message = 'Internal server error';
      }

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
        `${method} ${urlWithoutQuery} ${statusCode}\n` + `Error: ${message}`,
      );

      if (isKnownException(exception)) {
        this.logger.warn(
          '',
          `${method} ${urlWithoutQuery} ${statusCode}\n` + `Error: ${message}`,
        );
      } else {
        this.logger.error(
          '',
          `${method} ${urlWithoutQuery} ${statusCode}\n` +
            `Error: ${message}\n` +
            `Exception: ${exception.stack}`,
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
        direction: 'incoming',
        source: source,
        //userOrigin: user?.origin ?? null, //TODO: Implement origin for cross token from OSAdmin. eg. 'osadmin', 'osaccess'.
        userId: user?.id ?? null,
        userRole: user?.role ?? null,
        userName: user?.name ?? null,
        userEmail: user?.email ?? null,
        method,
        statusCode,
        message,
        exception: isKnownException(exception) ? null : exception.stack, // Only log stack if it is not a known exception.
        url: urlWithoutQuery,
        headers,
        params,
        query,
        body,
        response: responseData,
        ip,
        responseTime: `${Date.now() - now}ms`,
      };

      // Send response.
      response.status(statusCode).json({
        statusCode,
        message,
        timestamp: new Date().toISOString(),
      });

      function isReportException(error: any): boolean {
        return (
          error instanceof ServiceUnavailableException ||
          error instanceof InternalServerErrorException
        );
      }

      try {
        await axios.post('http://localhost:4000/log', {
          tenant: tenantId,
          source: source,
          userId: user?.id.toString() ?? 'null',
          userRole: user?.role.toString() ?? 'null',
          userName: user?.name.toString() ?? 'null',
          userEmail: user?.email.toString() ?? 'null',
          level: 'error',
          method: `${method}`,
          path: `${urlWithoutQuery}`,
          statusCode: `${statusCode}`,
          message: `${message}`,
          /* trace: isKnownException(exception) ? undefined : exception.stack,
          ...postHttpLogDto, */
          timestamp: new Date().toISOString(),
        });
      } catch (err) {
        this.logger.error('No se pudo enviar log al consumer:', err.message);
      }

      // If service is unavailable, do not try to save log on tenant.
      if (isReportException(exception)) {
        // Do not save log.
        throw new ServiceUnavailableException(
          `${method} ${urlWithoutQuery} ${exception.message}`,
        );
      }

      // Create log.
      try {
        await this.postHttpLogUseCase.execute(postHttpLogDto);

        try {
          await axios.post('http://localhost:4000/log', {
            tenant: tenantId,
            level: 'error',
            message: `[${tenantId}] ${method} ${urlWithoutQuery} ${statusCode} - ${message}`,
            trace: isKnownException(exception) ? undefined : exception.stack,
            ...postHttpLogDto,
            timestamp: new Date().toISOString(),
          });
        } catch (err) {
          this.logger.error('No se pudo enviar log al consumer:', err.message);
        }
      } catch (error) {
        // NOTE: If request has not token, an UnauthorizedException will be thrown.
        // And if the Tenant has not initialized, the Log will not be saved triggering an ServiceUnavailableException.

        try {
          await axios.post('http://localhost:4000/log', {
            tenant: tenantId,
            level: 'error',
            message: `[${tenantId}] ${method} ${urlWithoutQuery} ${statusCode} - ${message}`,
            trace: isKnownException(exception) ? undefined : exception.stack,
            ...postHttpLogDto,
            timestamp: new Date().toISOString(),
          });
        } catch (err) {
          this.logger.error('No se pudo enviar log al consumer:', err.message);
        }

        throw new ServiceUnavailableException(
          `${method} ${urlWithoutQuery} ${error.message}`,
        );
      }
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
