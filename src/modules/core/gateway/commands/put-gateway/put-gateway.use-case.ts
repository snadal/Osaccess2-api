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
import { Gateway } from '../../entities/gateway.entity';
import { GetGatewayUseCase } from '../../queries/get-geteway/get-gateway.use-case';
import { PutGatewayDto } from './put-gateway.dto';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';

@Injectable({ scope: Scope.REQUEST })
export class PutGatewayUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly getGatewayUseCase: GetGatewayUseCase,
    private readonly logger: ConsoleLoggerUseCase,
  ) {}

  async execute(putGatewayDto: PutGatewayDto): Promise<Gateway> {
    try {
      // INPUT DESTRUCTURE

      const { id, ...updateData } = putGatewayDto;

      // INPUT VALIDATION

      if (!id) {
        throw new BadRequestException('Missing required ID field');
      }

      if (Object.keys(updateData).length === 0) {
        throw new BadRequestException('No data provided for update');
      }

      // GET EXISTING GATEWAY

      let existingGateway: Gateway = null;

      try {
        existingGateway = await this.getGatewayUseCase.execute({ id });
      } catch (error) {
        if (error instanceof NotFoundException) {
          this.logger.warn('PUT /gateways', `Gateway with ID ${id} not found`);
          throw new UnprocessableEntityException(
            `Gateway with ID ${id} not found.`,
          );
        }
        throw error;
      }

      if (!existingGateway) {
        throw new UnprocessableEntityException(
          'The provided gateway must exist and be of the correct type.',
        );
      }

      // CONFLICT VALIDATION

      if (updateData.macAddress && updateData.macAddress !== existingGateway.macAddress) {
        try {
          await this.getGatewayUseCase.execute({ macAddress: updateData.macAddress });
          throw new ConflictException(
            `Gateway with macAddress ${updateData.macAddress} already exists.`,
          );
        } catch (error) {
          if (!(error instanceof NotFoundException)) {
            this.logger.warn('PUT /gateways', error.message);
            throw new UnprocessableEntityException(
              `Gateway with macAddress ${updateData.macAddress} already exists.`,
            );
          }
        }
      }

      // REPOSITORY

      const gatewayRepository: Repository<Gateway> =
        await this.repositoryService.getRepository(Gateway);

      // UPDATE MODEL

      const updatedGatewayModel = {
        ...existingGateway,
        ...updateData,
      };

      // SAVE MODEL TO DATABASE

      const savedGateway = await gatewayRepository.save(updatedGatewayModel as Gateway);

      // RESPONSE

      return savedGateway;
    } catch (error) {
      throw error;
    }
  }
}
