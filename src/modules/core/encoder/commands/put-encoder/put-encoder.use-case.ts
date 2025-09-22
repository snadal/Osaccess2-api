import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { Encoder } from '../../entities/encoder.entity';
import { GetEncoderUseCase } from '../../queries/get-encoder/get-encoder.use-case';
import { PutEncoderDto } from './put-encoder.dto';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { Repository } from 'typeorm';

@Injectable()
export class PutEncoderUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly getEncoderUseCase: GetEncoderUseCase,
    private readonly logger: ConsoleLoggerUseCase,
  ) {}

  async execute(putEncoderDto: PutEncoderDto): Promise<{ data: Encoder }> {
    try {
      // INPUT DESTRUCTURE
      const { id, ...updateData } = putEncoderDto;

      // INPUT VALIDATION
      if (!id) {
        throw new BadRequestException(
          `No identifier was provided. Please provide id.`,
        );
      }

      // GET EXISTING ENCODER
      let existingEncoder: Encoder;
      try {
        const response = await this.getEncoderUseCase.execute({ id });
        existingEncoder = response.data;
      } catch (error) {
        this.logger.warn('PUT /encoder', error.message);
        throw new NotFoundException(`Encoder with ID ${id} not found.`);
      }

      // CHECK THAT THERE IS DATA TO UPDATE
      if (Object.keys(updateData).length === 0) {
        throw new BadRequestException(`No data was provided for updating.`);
      }

      // REPOSITORY
      const encoderRepository: Repository<Encoder> =
        await this.repositoryService.getRepository(Encoder);

      // UPDATE
      const updatedEncoder = await encoderRepository.save({
        ...existingEncoder,
        ...updateData,
      } as Encoder);

      // RESPONSE
      return { data: updatedEncoder };
    } catch (error) {
      throw error;
    }
  }
}
