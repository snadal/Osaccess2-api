import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { Repository } from 'typeorm';
import { LockSlot } from '../../entities/lock-slot.entity';
import { GetLockSlotDto } from './get-lock-slot.dto';
import { REQUEST } from '@nestjs/core';

@Injectable({ scope: Scope.REQUEST })
export class GetLockSlotUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    @Inject(REQUEST) private readonly request: any,
  ) {}

  async execute(getLockSlotDto: GetLockSlotDto): Promise<LockSlot> {
    try {
      // INPUT DESTRUCTURE

      const { id, name, isActive = true, fields, include } = getLockSlotDto;

      // INPUT VALIDATION

      if (!id && !name) {
        throw new BadRequestException(
          `No identifier was provided. Please provide either id or name. ${this.request.requestId}`,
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

      // QUERY EXECUTION

      const lockSlot = await queryBuilder.getOne();

      if (!lockSlot) {
        throw new NotFoundException(
          `LockSlot not found. Please provide a valid identifier. ${this.request.requestId}`,
        );
      }

      // RESPONSE

      return lockSlot;
    } catch (error) {
      throw error;
    }
  }
}
