import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { Repository } from 'typeorm';
import { LockSlot } from '../../entities/lock-slot.entity';
import { GetLockSlotDto } from './get-lock-slot.dto';
import { REQUEST } from '@nestjs/core';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class GetLockSlotUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(getLockSlotDto: GetLockSlotDto): Promise<{ data: LockSlot }> {
    try {
      // INPUT DESTRUCTURE

      const {
        id,
        name,
        isActive = true,
        fields,
        include,
        includeNestedParents,
      } = getLockSlotDto;

      // INPUT VALIDATION

      if (!id && !name) {
        throw new BadRequestException(
          `No identifier was provided. Please provide either id or name.`,
        );
      }

      // REPOSITORY

      const lockSlotRepository: Repository<LockSlot> =
        await this.repositoryService.getRepository(LockSlot);

      // QUERY BUILDER

      const queryBuilder = lockSlotRepository.createQueryBuilder('lockSlot');

      // FILTERS

      if (id) {
        queryBuilder.where('lockSlot.id = :id', { id });
      }
      if (name) {
        queryBuilder.orWhere('lockSlot.name = :name', { name });
      }

      if (isActive !== undefined) {
        queryBuilder.andWhere('lockSlot.isActive = :isActive', { isActive });
      }

      // FIELDS

      if (fields?.length) {
        const selectedFields = fields.map(field => `lockSlot.${field}`);
        queryBuilder.select(selectedFields);

        if (!selectedFields.includes('lockSlot.id')) {
          queryBuilder.addSelect('lockSlot.id');
        }
      } else {
        queryBuilder.select('lockSlot');
      }

      // RELATIONS

      if (include?.length > 0) {
        for (const relation of include) {
          queryBuilder.leftJoinAndSelect(`lockSlot.${relation}`, relation);
        }
      }

      if (includeNestedParents) {
        queryBuilder.leftJoinAndSelect('lockSlot.subSpace', 'subSpace');
        queryBuilder.leftJoinAndSelect('subSpace.space', 'space');
        queryBuilder.leftJoinAndSelect('space.floor', 'floor');
        queryBuilder.leftJoinAndSelect('floor.zone', 'zone');
      }

      // QUERY EXECUTION

      const lockSlot = await queryBuilder.getOne();

      if (!lockSlot) {
        throw new NotFoundException(
          `LockSlot not found. Please provide a valid identifier.`,
        );
      }

      // RESPONSE

      return {
        data: lockSlot,
      };
    } catch (error) {
      throw error;
    }
  }
}
