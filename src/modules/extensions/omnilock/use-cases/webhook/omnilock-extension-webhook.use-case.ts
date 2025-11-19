import { BadRequestException, Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { plainToClass } from 'class-transformer';
import { validate } from 'class-validator';
import { Request } from 'express';
import { LockSlotRecord } from 'src/modules/core/lock-slot-records/entities/lock-slot-record.entity';
import { CreateLockSlotRecordUseCase } from 'src/modules/core/lock-slot-records/use-cases/create-lock-slot-record/create-lock-slot-record.use-case';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

import {
  OmnilockWebhookDto,
  OmnilockWebhookRecordDto,
} from './omnilock-extension-webhook.dto';

@Injectable({ scope: Scope.REQUEST })
export class OmnilockExtensionWebhookUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly createLockSlotRecordUseCase: CreateLockSlotRecordUseCase,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    omnilockWebhookDto: OmnilockWebhookDto,
  ): Promise<CommonSingleResponseDto<LockSlotRecord[]>> {
    const results: LockSlotRecord[] = [];

    // Procesar cada record en el objeto records
    for (const [key, record] of Object.entries(omnilockWebhookDto.records)) {
      try {
        // Validar y transformar el record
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

        // Transformar el record del webhook al formato de CreateLockSlotRecordDto
        const createLockSlotRecordDto = {
          lockId: recordDto.lockId,
          serverDate: recordDto.serverDate,
          lockDate: recordDto.lockDate,
          recordType: recordDto.recordType,
          success: recordDto.success,
          keyboardPwd: recordDto.keyboardPwd,
          username: recordDto.username,
        };

        // Llamar al use case para crear el lock slot record
        const response = await this.createLockSlotRecordUseCase.execute(
          createLockSlotRecordDto,
        );

        if (response.data) {
          results.push(response.data);
        }
      } catch (error) {
        this.logger.error(
          `Error procesando record ${key} del webhook de Omnilock: ${error.message}`,
          error.stack,
        );
        // Continuar procesando otros records aunque uno falle
      }
    }

    return { data: results };
  }
}
