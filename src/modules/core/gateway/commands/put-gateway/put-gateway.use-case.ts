import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { PutGatewayDto } from 'src/modules/core/gateway/commands/put-gateway/put-gateway.dto';
import { Gateway } from 'src/modules/core/gateway/entities/gateway.entity';
import { GetGatewayUseCase } from 'src/modules/core/gateway/queries/get-gateway/get-gateway.use-case';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { Repository } from 'typeorm';

@Injectable()
export class PutGatewayUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly repositoryService: RepositoryService,
    private readonly getGatewayUseCase: GetGatewayUseCase,
  ) {}

  async execute(putGatewayDto: PutGatewayDto): Promise<{ data: Gateway }> {
    // INPUT DESTRUCTURE

    const { id, ...updateData } = putGatewayDto;

    // INPUT VALIDATION
    if (!id) {
      throw new BadRequestException(
        `No identifier was provided. Please provide id.`,
      );
    }

    // GET EXISTING GATEWAY

    let existingGateway: Gateway;
    try {
      const response = await this.getGatewayUseCase.execute({ id });
      existingGateway = response.data;
    } catch (error) {
      this.logger.warn('PUT /gateways', error.message);
      throw new NotFoundException(`Gateway not found.`);
    }

    // VALIDATE ISACTIVE STATE
    if (updateData.isActive !== undefined) {
      if (updateData.isActive === existingGateway.isActive) {
        throw new BadRequestException(
          `Gateway is already ${updateData.isActive ? 'active' : 'inactive'}.`,
        );
      }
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
          `Gateway with macAddress ${updateData.macAddress} already exists.`,
        );
      } catch (error) {
        if (!(error instanceof NotFoundException)) {
          this.logger.warn('PUT /gateways', error.message);
          throw new ConflictException(
            `Gateway with macAddress ${updateData.macAddress} already exists.`,
          );
        }
      }
    }

    // CHECK THAT THERE IS DATA TO UPDATE
    if (Object.keys(updateData).length === 0) {
      throw new BadRequestException(`No data was provided for updating.`);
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

    return { data: updatedGateway };
  }
}
