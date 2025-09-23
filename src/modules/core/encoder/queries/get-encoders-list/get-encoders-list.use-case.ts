import { Inject, Injectable, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { Encoder } from '../../entities/encoder.entity';

import { GetEncoderListDto } from './get-encoders-list.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetEncoderListUseCase {
  constructor(private readonly repositoryService: RepositoryService) {}

  async execute(
    getEncoderListDto: GetEncoderListDto,
  ): Promise<{ data: Encoder[]; total: number }> {
    try {
      // INPUT DESTRUCTURE
      const { fields, type, name, isACR, isActive, limit } = getEncoderListDto;

      // REPOSITORY
      const encoderRepository: Repository<Encoder> =
        await this.repositoryService.getRepository(Encoder);

      // QUERY BUILDER
      const queryBuilder = encoderRepository.createQueryBuilder('Encoder');

      // FILTERS
      if (type) {
        queryBuilder.andWhere('Encoder.type = :type', { type });
      }

      if (name) {
        queryBuilder.andWhere('Encoder.name LIKE :name', { name: `%${name}%` });
      }

      if (isACR !== undefined) {
        queryBuilder.andWhere('Encoder.isACR = :isACR', { isACR });
      }

      if (isActive !== undefined) {
        queryBuilder.andWhere('Encoder.isActive = :isActive', { isActive });
      } else {
        // Por defecto, solo mostrar encoders activos
        queryBuilder.andWhere('Encoder.isActive = :isActive', {
          isActive: true,
        });
      }

      // FIELDS
      if (fields?.length > 0) {
        const selectedFields = fields.map(field => `Encoder.${field}`);
        queryBuilder.select(selectedFields);

        if (!selectedFields.includes('Encoder.id')) {
          queryBuilder.addSelect('Encoder.id');
        }
      } else {
        queryBuilder.select('Encoder');
      }

      // ORDER BY
      queryBuilder.orderBy('Encoder.createdAt', 'DESC');

      // PAGINATION
      if (limit) {
        queryBuilder.limit(limit);
      }

      // QUERY EXECUTION
      const [encoders, total] = await queryBuilder.getManyAndCount();

      // RESPONSE
      return {
        data: encoders,
        total,
      };
    } catch (error) {
      throw error;
    }
  }
}
