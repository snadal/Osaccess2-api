import { Inject, Injectable, NotFoundException, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { Encoder } from '../../entities/encoder.entity';
import { GetEncoderDto } from './get-encoder.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetEncoderUseCase {
  constructor(private readonly repositoryService: RepositoryService) {}

  async execute(getEncoderDto: GetEncoderDto): Promise<{ data: Encoder }> {
    try {
      // INPUT DESTRUCTURE
      const { id, isActive = true } = getEncoderDto;

      // INPUT VALIDATION
      if (!id) {
        throw new NotFoundException(
          ' No identifier was provided. Please provide ID.',
        );
      }

      // REPOSITORY
      const encoderRepository: Repository<Encoder> =
        await this.repositoryService.getRepository(Encoder);

      // QUERY BUILDER
      const queryBuilder = encoderRepository.createQueryBuilder('Encoder');

      // FILTERS
      if (id) {
        queryBuilder.where('Encoder.id = :id', { id });
      }

      if (isActive) {
        queryBuilder.andWhere('Encoder.isActive = :isActive', {
          isActive: true,
        });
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
      throw error;
    }
  }
}
