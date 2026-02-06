import { Inject, Injectable, Logger, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class ConsoleLoggerService {
  constructor(@Inject(REQUEST) private readonly request: Request) {}

  log(
    level: 'INFO' | 'WARN' | 'ERROR' | 'DEBUG',
    origin: string,
    message: string,
    trace?: string,
  ): void {
    const logger = new Logger('DOSAccessService');

    const tenantId =
      this.request?.headers?.['x-tenant-id'] ||
      this.request?.headers?.['X-Tenant-Id'];
    const traceId = (this.request as any)?.traceId;

    const tenantPrefix = tenantId ? `[${tenantId}]` : '';
    const tracePrefix = traceId ? `[${traceId}]` : '';
    const prefixes = [tenantPrefix, tracePrefix].filter(Boolean).join(' ');

    let formattedMessage: string;
    if (origin === '') {
      formattedMessage = `[INTERNAL]${prefixes ? ` ${prefixes}` : ''} ${message}`;
    } else {
      formattedMessage = `[INTERNAL]${prefixes ? ` ${prefixes}` : ''} [${origin}] ${message}`;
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
}
