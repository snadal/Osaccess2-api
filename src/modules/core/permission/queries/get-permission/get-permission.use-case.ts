import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { Repository } from 'typeorm';
import { Permission } from '../../entities/permission.entity';
import { GetPermissionDto } from './get-permission.dto';
import { REQUEST } from '@nestjs/core';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class GetPermissionUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    getPermissionDto: GetPermissionDto,
  ): Promise<{ data: Permission }> {
    try {
      // INPUT DESTRUCTURE

      const { id, isActive = true, fields, include } = getPermissionDto;

      // INPUT VALIDATION

      if (!id) {
        throw new BadRequestException(
          `No identifier was provided. Please provide a valid identifier.`,
        );
      }

      // REPOSITORY

      const permissionRepository: Repository<Permission> =
        await this.repositoryService.getRepository(Permission);

      // QUERY BUILDER

      const queryBuilder =
        permissionRepository.createQueryBuilder('Permission');

      // FILTERS

      if (id) {
        queryBuilder.where('Permission.id = :id', { id });
      }

      if (isActive !== undefined) {
        queryBuilder.andWhere('Permission.isActive = :isActive', { isActive });
      }

      // FIELDS

      if (fields?.length > 0) {
        const selectedFields = fields.map(field => `Permission.${field}`);
        queryBuilder.select(selectedFields);

        if (!selectedFields.includes('Permission.id')) {
          queryBuilder.addSelect('Permission.id');
        }
      } else {
        queryBuilder.select('Permission');
      }

      // RELATIONS

      if (include?.length > 0) {
        for (const relation of include) {
          queryBuilder.leftJoinAndSelect(`Permission.${relation}`, relation);
        }
      }

      // QUERY EXECUTION

      const permission = await queryBuilder.getOne();

      if (!permission) {
        throw new NotFoundException(
          `Permission not found. Please provide a valid identifier.`,
        );
      }

      // RESPONSE

      return { data: permission };
    } catch (error) {
      throw error;
    }
  }
}
