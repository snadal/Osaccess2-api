import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { Repository } from 'typeorm';
import { Method } from '../../entities/method.entity';
import { GetMethodUseCase } from '../../queries/get-method/get-method.use-case';
import { PutMethodDto } from './put-method.dto';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';

@Injectable({ scope: Scope.REQUEST })
export class PutMethodUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly getMethodUseCase: GetMethodUseCase,
    private readonly logger: ConsoleLoggerUseCase,
  ) {}

  async execute(putMethodDto: PutMethodDto): Promise<Method> {
    try {
      // INPUT DESTRUCTURE

      const { id, ...updateData } = putMethodDto;

      // INPUT VALIDATION

      if (!id) {
        throw new BadRequestException('Missing required ID field');
      }

      if (Object.keys(updateData).length === 0) {
        throw new BadRequestException('No data provided for update');
      }

      // GET EXISTING METHOD

      let existingMethod: Method = null;

      try {
        existingMethod = await this.getMethodUseCase.execute({
          id,
        });
      } catch (error) {
        if (error instanceof NotFoundException) {
          this.logger.warn('PUT /methods', `Method with ID ${id} not found`);
          throw new UnprocessableEntityException(
            `Method with ID ${id} not found.`,
          );
        }
        throw error;
      }

      if (!existingMethod) {
        throw new UnprocessableEntityException(
          'The provided method must exist and be of the correct type.',
        );
      }

      // REPOSITORY

      const methodRepository: Repository<Method> =
        await this.repositoryService.getRepository(Method);



      // VALIDATE DATES

      if (updateData.validFrom && updateData.validTo) {
        const validFromDate = new Date(updateData.validFrom);
        const validToDate = new Date(updateData.validTo);

        if (validFromDate >= validToDate) {
          throw new BadRequestException(
            'validFrom date must be before validTo date.',
          );
        }
      }

      // UPDATE MODEL  & SAVE MODEL TO DATABASE

      const savedMethod = await methodRepository.save({
        ...existingMethod,
        ...updateData,
      });

      // RESPONSE

      return savedMethod;
    } catch (error) {
      throw error;
    }
  }
}
