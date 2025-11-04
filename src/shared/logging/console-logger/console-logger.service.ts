import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class ConsoleLoggerService {
  constructor() {}

  log(
    level: 'INFO' | 'WARN' | 'ERROR' | 'DEBUG',
    origin: string,
    message: string,
    trace?: string,
  ): void {
    const logger = new Logger('OSAdminService');

    let formattedMessage = `[INTERNAL] [${origin}] ${message}`;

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
}
