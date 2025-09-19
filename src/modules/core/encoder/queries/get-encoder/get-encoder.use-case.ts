import { Inject, Injectable, NotFoundException, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { Encoder } from '../../entities/encoder.entity';
import { GetEncoderDto } from './get-encoder.dto';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';

@Injectable({ scope: Scope.REQUEST })
export class GetEncoderUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(getEncoderDto: GetEncoderDto): Promise<{ data: Encoder }> {
    try {
      // INPUT DESTRUCTURE
      const { id, fields } = getEncoderDto;

      // INPUT VALIDATION
      if (!id) {
        throw new NotFoundException('ID del encoder es requerido.');
      }

      // REPOSITORY
      const encoderRepository: Repository<Encoder> =
        await this.repositoryService.getRepository(Encoder);

      // QUERY BUILDER
      const queryBuilder = encoderRepository.createQueryBuilder('Encoder');

      // FILTERS
      queryBuilder.where('Encoder.id = :id', { id });
      queryBuilder.andWhere('Encoder.isActive = :isActive', { isActive: true });

      // FIELDS
      if (fields?.length) {
        const selectedFields = fields.map(field => `Encoder.${field}`);
        queryBuilder.select(selectedFields);

        if (!selectedFields.includes('Encoder.id')) {
          queryBuilder.addSelect('Encoder.id');
        }
      } else {
        queryBuilder.select('Encoder');
      }

      // QUERY EXECUTION
      const encoder: Encoder | null =
        (await queryBuilder.getOne()) as Encoder | null;

      if (!encoder) {
        throw new NotFoundException(`Encoder con ID ${id} no encontrado.`);
      }

      // RESPONSE
      return {
        data: encoder,
      };
    } catch (error) {
      this.logger.error('Error al obtener encoder', error);
      throw error;
    }
  }
}
