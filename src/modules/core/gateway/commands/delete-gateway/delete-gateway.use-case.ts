import {
  Injectable,
  Scope,
  NotFoundException,
  BadRequestException,
  Inject,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { DeleteGatewayDto } from './delete-gateway.dto';
import { Gateway } from '../../entities/gateway.entity';
import { GetGatewayUseCase } from '../../queries/get-gateway/get-gateway.use-case';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class DeleteGatewayUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly repositoryService: RepositoryService,
    private readonly getGatewayUseCase: GetGatewayUseCase,
  ) {}

  async execute(
    deleteGatewayDto: DeleteGatewayDto,
  ): Promise<{ message: string }> {
    try {
      // INPUT DESTRUCTURE

      const { id } = deleteGatewayDto;

      // INPUT VALIDATION

      if (!id) {
        throw new BadRequestException(`Gateway ID is required.`);
      }

      // REPOSITORIES

      const gatewayRepository: Repository<Gateway> =
        await this.repositoryService.getRepository(Gateway);

      // VALIDATE GATEWAY EXISTS

      const response = await this.getGatewayUseCase.execute({ id });

      const gateway = response.data;

      if (!gateway) {
        throw new NotFoundException(
          `Gateway with id ${id} not found or already deleted.`,
        );
      }

      // UPDATE

      gateway.isActive = false;

      // SAVE

      await gatewayRepository.save(gateway);

      // RESPONSE

      return {
        message: `Gateway with id ${id} has been successfully deleted.`,
      };
    } catch (error) {
      this.logger.warn('DELETE /gateways', error.message);
      throw error;
    }
  }
}
