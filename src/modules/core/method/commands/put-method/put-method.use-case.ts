import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { Repository } from 'typeorm';
import { Method } from '../../entities/method.entity';
import { GetMethodUseCase } from '../../queries/get-method/get-method.use-case';
import { PutMethodDto } from './put-method.dto';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable()
export class PutMethodUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly repositoryService: RepositoryService,
    private readonly getMethodUseCase: GetMethodUseCase,
  ) {}

  async execute(putMethodDto: PutMethodDto): Promise<{ data: Method }> {
    try {
      // INPUT DESTRUCTURE

      const { id, ...updateData } = putMethodDto;

      // INPUT VALIDATION

      if (!id) {
        throw new BadRequestException(
          `No identifier was provided. Please provide id `,
        );
      }

      // GET EXISTING METHOD

      let existingMethod: Method;
      try {
        const response = await this.getMethodUseCase.execute({ id });
        existingMethod = response.data;
      } catch (error) {
        this.logger.warn('PUT /methods', error.message);
        throw new NotFoundException(`Method not found.`);
      }

      // VALIDATE ISACTIVE STATE

      if (updateData.isActive !== undefined) {
        if (updateData.isActive === existingMethod.isActive) {
          throw new BadRequestException(
            `Method is already ${updateData.isActive ? 'active' : 'inactive'}.`,
          );
        }
      }

      // VALIDATE DATES

      if (updateData.validFrom && updateData.validTo) {
        const validFromDate = new Date(updateData.validFrom);
        const validToDate = new Date(updateData.validTo);

        if (validFromDate >= validToDate) {
          throw new BadRequestException(
            `validFrom date must be before validTo date. `,
          );
        }
      }

      // CHECK THAT THERE IS DATA TO UPDATE

      if (Object.keys(updateData).length === 0) {
        throw new BadRequestException(`No data was provided for updating. `);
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

      return {
        data: updatedMethod,
      };
    } catch (error) {
      throw error;
    }
  }
}
