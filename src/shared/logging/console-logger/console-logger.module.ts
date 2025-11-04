import { Module } from '@nestjs/common';

import { ConsoleLoggerService } from './console-logger.service';

@Module({
  providers: [ConsoleLoggerService],
  exports: [ConsoleLoggerService],
})
export class ConsoleLoggerModule {}
