import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import { Encoder } from 'src/modules/core/encoder/entities/encoder.entity';
import { GetEncoderDto } from 'src/modules/core/encoder/queries/get-encoder/get-encoder.dto';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { Repository } from 'typeorm';

@Injectable({ scope: Scope.REQUEST })
export class GetEncoderUseCase {
  constructor(private readonly repositoryService: RepositoryService) {}

  async execute(getEncoderDto: GetEncoderDto): Promise<{ data: Encoder }> {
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
    const encoder: Encoder | null = await queryBuilder.getOne();
    if (!encoder) {
      throw new NotFoundException(`Encoder con ID ${id} no encontrado.`);
    }

    // RESPONSE
    return {
      data: encoder,
    };
  }
}
