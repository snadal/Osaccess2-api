import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { Repository } from 'typeorm';
import { Gateway } from '../../entities/gateway.entity';
import { GetGatewayUseCase } from '../../queries/get-geteway/get-gateway.use-case';
import { PutGatewayDto } from './put-gateway.dto';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { REQUEST } from '@nestjs/core';

@Injectable()
export class PutGatewayUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: any,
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
        throw new BadRequestException(
          `No identifier was provided. Please provide id ${this.request.requestId}`,
        );
      }

      // GET EXISTING GATEWAY

      let existingGateway: Gateway;
      try {
        existingGateway = await this.getGatewayUseCase.execute({ id });
      } catch (error) {
        this.logger.warn('PUT /gateways', error.message);
        throw new NotFoundException(
          `Gateway with ID ${id} not found. ${this.request.requestId} `,
        );
      }

      // MAC ADDRESS CONFLICT VALIDATION

      if (
        updateData.macAddress &&
        updateData.macAddress !== existingGateway.macAddress
      ) {
        try {
          await this.getGatewayUseCase.execute({
            macAddress: updateData.macAddress,
          });
          throw new ConflictException(
            `Gateway with macAddress ${updateData.macAddress} already exists. ${this.request.requestId}`,
          );
        } catch (error) {
          if (!(error instanceof NotFoundException)) {
            this.logger.warn('PUT /gateways', error.message);
            throw new ConflictException(
              `Gateway with macAddress ${updateData.macAddress} already exists. ${this.request.requestId}`,
            );
          }
        }
      }

      // CHECK THAT THERE IS DATA TO UPDATE

      if (Object.keys(updateData).length === 0) {
        throw new BadRequestException(
          `No data was provided for updating. ${this.request.requestId}`,
        );
      }

      // REPOSITORY

      const gatewayRepository: Repository<Gateway> =
        await this.repositoryService.getRepository(Gateway);

      // UPDATE

      const updatedGateway = await gatewayRepository.save({
        ...existingGateway,
        ...updateData,
      } as Gateway);

      // RESPONSE

      return updatedGateway;
    } catch (error) {
      throw error;
    }
  }
}
