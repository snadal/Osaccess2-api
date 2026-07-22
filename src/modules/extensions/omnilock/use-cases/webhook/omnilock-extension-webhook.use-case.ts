import { BadRequestException, Injectable, Scope } from '@nestjs/common';
import { plainToClass } from 'class-transformer';
import { validate } from 'class-validator';
import { LockSlotRecord } from 'src/modules/core/audit/lock-slot-records/entities/lock-slot-record.entity';
import { CreateLockSlotRecordUseCase } from 'src/modules/core/audit/lock-slot-records/use-cases/create-lock-slot-record/create-lock-slot-record.use-case';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

import {
  OmnilockWebhookDto,
  OmnilockWebhookRecordDto,
} from './omnilock-extension-webhook.dto';

@Injectable({ scope: Scope.REQUEST })
export class OmnilockExtensionWebhookUseCase {
  constructor(
    private readonly createLockSlotRecordUseCase: CreateLockSlotRecordUseCase,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    omnilockWebhookDto: OmnilockWebhookDto,
  ): Promise<CommonSingleResponseDto<LockSlotRecord[]>> {
    const results: LockSlotRecord[] = [];

    for (const [key, record] of Object.entries(omnilockWebhookDto.records)) {
      try {
        const recordDto = plainToClass(OmnilockWebhookRecordDto, record, {
          enableImplicitConversion: true,
        });
        const validationErrors = await validate(recordDto, {
          whitelist: true,
          forbidNonWhitelisted: false,
        });

        if (validationErrors.length > 0) {
          const errorMessages = validationErrors
            .map(error => {
              if (error.constraints) {
                return Object.values(error.constraints).join(', ');
              }
              return `${error.property}: validation failed`;
            })
            .join('; ');

          throw new BadRequestException(
            `Invalid record ${key}: ${errorMessages}`,
          );
        }

        const createLockSlotRecordDto = {
          lockId: recordDto.lockId,
          serverDate: new Date(recordDto.serverDate),
          lockDate: new Date(recordDto.lockDate),
          recordType: recordDto.recordType,
          success: recordDto.success,
          // Omnilock may send the pin as keyboardPwd or accessKeyboardPwd
          keyboardPwd: recordDto.keyboardPwd ?? recordDto.accessKeyboardPwd,
          username: recordDto.username,
        };

        const response = await this.createLockSlotRecordUseCase.execute(
          createLockSlotRecordDto,
        );

        if (response.data) {
          results.push(response.data);
        }
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Unknown error.';
        const stack = error instanceof Error ? error.stack : undefined;
        this.logger.error(
          `Error processing Omnilock webhook record ${key}: ${message}`,
          stack,
        );
        // Continue with remaining records when one fails
      }
    }

    return { data: results };
  }
}
