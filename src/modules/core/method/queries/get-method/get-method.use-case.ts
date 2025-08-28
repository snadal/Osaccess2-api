import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { Method } from '../../entities/method.entity';
import { GetMethodDto } from './get-method.dto';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { REQUEST } from '@nestjs/core';

@Injectable({ scope: Scope.REQUEST })
export class GetMethodUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    @Inject(REQUEST) private readonly request: any,
  ) {}

  async execute(getMethodDto: GetMethodDto): Promise<Method> {
    try {
      // INPUT DESTRUCTURE

      const { id, isActive = true, fields, include } = getMethodDto;

      // INPUT VALIDATION

      if (!id) {
        throw new BadRequestException(
          `No identifier was provided. Please provide a valid identifier. ${this.request.requestId}`,
        );
      }

      // REPOSITORY

      const methodRepository: Repository<Method> =
        await this.repositoryService.getRepository(Method);

      // QUERY BUILDER

      const queryBuilder = methodRepository.createQueryBuilder('Method');

      // FILTERS

      if (id) {
        queryBuilder.where('Method.id = :id', { id });
      }

      if (isActive !== undefined) {
        queryBuilder.andWhere('Method.isActive = :isActive', { isActive });
      }

      // FIELDS

      if (fields?.length > 0) {
        const selectedFields = fields.map(field => `Method.${field}`);
        queryBuilder.select(selectedFields);

        if (!selectedFields.includes('Method.id')) {
          queryBuilder.addSelect('Method.id');
        }
      } else {
        queryBuilder.select('Method');
      }

      // RELATIONS

      if (include?.length > 0) {
        for (const relation of include) {
          queryBuilder.leftJoinAndSelect(`Method.${relation}`, relation);
        }
      }

      // QUERY EXECUTION

      const method = await queryBuilder.getOne();

      if (!method) {
        throw new NotFoundException(
          `Method not found. Please provide a valid identifier. ${this.request.requestId}`,
        );
      }

      // RESPONSE

      return method;
    } catch (error) {
      throw error;
    }
  }
}
