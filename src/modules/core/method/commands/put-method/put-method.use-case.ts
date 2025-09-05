import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { Repository } from 'typeorm';
import { Method } from '../../entities/method.entity';
import { GetMethodUseCase } from '../../queries/get-method/get-method.use-case';
import { PutMethodDto } from './put-method.dto';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { REQUEST } from '@nestjs/core';

@Injectable()
export class PutMethodUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: any,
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
        throw new BadRequestException(
          `No identifier was provided. Please provide id ${this.request.requestId}`,
        );
      }

      // GET EXISTING METHOD

      let existingMethod: Method;
      try {
        existingMethod = await this.getMethodUseCase.execute({ id });
      } catch (error) {
        this.logger.warn('PUT /methods', error.message);
        throw new NotFoundException(
          `Method with ID ${id} not found. ${this.request.requestId} `,
        );
      }

      // VALIDATE DATES

      if (updateData.validFrom && updateData.validTo) {
        const validFromDate = new Date(updateData.validFrom);
        const validToDate = new Date(updateData.validTo);

        if (validFromDate >= validToDate) {
          throw new BadRequestException(
            `validFrom date must be before validTo date. ${this.request.requestId}`,
          );
        }
      }

      // CHECK THAT THERE IS DATA TO UPDATE

      if (Object.keys(updateData).length === 0) {
        throw new BadRequestException(
          `No data was provided for updating. ${this.request.requestId}`,
        );
      }

      // REPOSITORY

      const methodRepository: Repository<Method> =
        await this.repositoryService.getRepository(Method);

      // UPDATE

      const updatedMethod = await methodRepository.save({
        ...existingMethod,
        ...updateData,
      } as Method);

      // RESPONSE

      return updatedMethod;
    } catch (error) {
      throw error;
    }
  }
}
