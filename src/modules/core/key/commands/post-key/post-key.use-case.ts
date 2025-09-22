import { BadRequestException, Inject, Injectable, Scope } from '@nestjs/common';
import { PostKeyDto } from './post-key.dto';
import { Repository } from 'typeorm';
import { Key } from '../../entities/key.entity';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { GetMethodUseCase } from 'src/modules/core/method/queries/get-method/get-method.use-case';
import { LockSlot } from 'src/modules/core/lock-slot/entities/lock-slot.entity';
import { GetLockSlotUseCase } from 'src/modules/core/lock-slot/queries/get-lock-slot/get-lock-slot.use-case';
import { Method } from 'src/modules/core/method/entities/method.entity';
import { PostOmnilockPasswordUseCase } from 'src/modules/services/omnilock/password/commands/post-omnilock-password/post-omnilock-password.use-case';
import {
  LOCK_SLOT_ENTITY_INCLUDE_ENUM,
  METHOD_ENTITY_INCLUDE_ENUM,
  METHOD_ENTITY_TYPE_ENUM,
} from 'src/lib/constants/enum.constant';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class PostKeyUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly repositoryService: RepositoryService,
    private readonly getMethodUseCase: GetMethodUseCase,
    private readonly getLockSlotUseCase: GetLockSlotUseCase,
    private readonly postOmnilockPasswordUseCase: PostOmnilockPasswordUseCase,
  ) {}

  async execute(postKeyDto: PostKeyDto): Promise<{ data: Key }> {
    try {
      // INPUT DESTRUCTURE

      const { methodId, lockSlotId, value } = postKeyDto;

      // INPUT VALIDATION

      if (!methodId || !lockSlotId) {
        throw new BadRequestException(
          'Missing required fields. Please provide required fields.',
        );
      }

      // RELATIONS VALIDATION

      let method: Method = null;
      let lockSlot: LockSlot = null;

      try {
        const response = await this.getMethodUseCase.execute({
          id: methodId,
          include: [METHOD_ENTITY_INCLUDE_ENUM.PERMISSION],
        });
        method = response.data;
        const response2 = await this.getLockSlotUseCase.execute({
          id: lockSlotId,
          include: [LOCK_SLOT_ENTITY_INCLUDE_ENUM.LOCK],
        });
        lockSlot = response2.data;
      } catch (error) {
        this.logger.error('POST /keys', error.message, error.stack);
      }

      if (!method || !lockSlot) {
        throw new BadRequestException('Invalid methodId or lockSlotId.');
      }

      if (
        !method.isActive ||
        !method.permission.isActive ||
        !lockSlot.isActive ||
        !lockSlot.lock.isActive ||
        !lockSlot.lock.externalId
      ) {
        throw new BadRequestException(
          'Permission, method, lockSlot or lock are not valid.',
        );
      }

      // REPOSITORY

      const keyRepository: Repository<Key> =
        await this.repositoryService.getRepository(Key);

      // CREATE MODEL

      const createdKeyModel = keyRepository.create({
        ...postKeyDto,
        method,
        lockSlot,
        type: method.type,
        validFrom: method.validFrom,
        validTo: method.validTo,
        attempts: 1,
      });

      // SAVE MODEL TO DATABASE

      let savedKey = await keyRepository.save(createdKeyModel);

      // SEND TO OMNILOCK - HERE NEED A SWITCH STATEMENT FOR METHOD OR METHODS.

      let keyResult: any = null;

      if (method.type === METHOD_ENTITY_TYPE_ENUM.MIFARE_CLASSIC) {
        keyResult = {
          isOperative: false,
          value: value,
          raw: null,
          error: null,
        };
      }

      if (method.type === METHOD_ENTITY_TYPE_ENUM.PASSCODE) {
        const passcode =
          value || Math.floor(1000 + Math.random() * 9000).toString();
        try {
          this.logger.debug(
            'POST /keys',
            `Sending passcode to Omnilock for lock ${lockSlot.lock.externalId}`,
          );

          const omnilockResult = await this.postOmnilockPasswordUseCase.execute(
            {
              ID: lockSlot.lock.externalId.toString(),
              startDate: method.validFrom,
              endDate: method.validTo,
              password: passcode,
            },
          );

          /*
          {"keyboardPwdId": 2788969}
          */

          this.logger.debug(
            'POST /keys',
            `Omnilock result: ${JSON.stringify(omnilockResult)}`,
          );

          if (omnilockResult.keyboardPwdId) {
            keyResult = {
              isOperative: true,
              value: passcode,
              raw: omnilockResult,
              error: null,
            };
          } else {
            // Usually this is not going to happen.
            this.logger.error(
              'POST /keys',
              'Omnilock error sending passcode to lock',
              omnilockResult,
            );
          }
        } catch (error) {
          // This is the real error.
          this.logger.warn(
            'POST /keys',
            `Error sending passcode to Omnilock: ${error.message}`,
          );
          keyResult = {
            isOperative: false,
            value: null,
            raw: error,
            error: error.message,
          };
        }
      } else {
        throw new BadRequestException(
          `Method type ${method.type} not supported.`,
        );
      }

      if (keyResult) {
        savedKey.value = keyResult.value;
        savedKey.isOperative = keyResult.isOperative;
        savedKey.raw = keyResult.raw;
        savedKey.error = keyResult.error;
        savedKey = await keyRepository.save(savedKey);
      }

      // RESPONSE

      return { data: savedKey };
    } catch (error) {
      throw error;
    }
  }
}
