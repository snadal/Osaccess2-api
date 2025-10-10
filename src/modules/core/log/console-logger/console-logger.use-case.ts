import { Inject, Injectable, Logger, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class ConsoleLoggerUseCase {
  constructor(@Inject(REQUEST) private readonly request: Request) {}

  log(
    level: 'INFO' | 'WARN' | 'ERROR' | 'DEBUG',
    origin: string,
    message: string,
    trace?: string,
  ): void {
    const tenantId = this.getTenantId() || 'unknown-tenant';
    const logger = new Logger(tenantId);

    const requestId =
      this.request.headers['x-request-id'] || this.request.requestId || null;

    let formattedMessage = `[INTERNAL] [${requestId}] [${origin}] ${message}`;
    if (origin === '') {
      formattedMessage = message;
    }
    switch (level) {
      case 'INFO':
        logger.log(formattedMessage);
        break;
      case 'WARN':
        logger.warn(formattedMessage);
        break;
      case 'ERROR':
        logger.error(formattedMessage, trace);
        break;
      case 'DEBUG':
        logger.debug(formattedMessage);
        break;
    }
  }

  info(origin: string, message: string): void {
    this.log('INFO', origin, message);
  }

  warn(origin: string, message: string): void {
    this.log('WARN', origin, message);
  }

  error(origin: string, message: string, trace?: string): void {
    this.log('ERROR', origin, message, trace);
  }

  debug(origin: string, message: string): void {
    this.log('DEBUG', origin, message);
  }

  private getTenantId(): string {
    return (this.request.headers['x-tenant-id'] as string) || 'unknown-tenant';
  }
}
