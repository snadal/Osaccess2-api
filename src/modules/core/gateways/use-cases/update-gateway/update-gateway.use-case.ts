import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { Gateway } from 'src/modules/core/gateways/entities/gateway.entity';
import { GetGatewayUseCase } from 'src/modules/core/gateways/use-cases/get-gateway/get-gateway.use-case';
import { UpdateGatewayDto } from 'src/modules/core/gateways/use-cases/update-gateway/update-gateway.dto';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

@Injectable()
export class UpdateGatewayUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly getGatewayUseCase: GetGatewayUseCase,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    updateGatewayDto: UpdateGatewayDto,
  ): Promise<CommonSingleResponseDto<Gateway>> {
    // INPUT DESTRUCTURE
    const { id } = updateGatewayDto;

    // INPUT VALIDATION
    ValidationUtils.validateRequiredFields({
      id,
    });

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
    if (
      updateGatewayDto.isActive !== undefined &&
      existingGateway.isActive === updateGatewayDto.isActive
    ) {
      throw new BadRequestException(
        `Gateway is already ${updateGatewayDto.isActive ? 'active' : 'inactive'}.`,
      );
    }

    // MAC ADDRESS CONFLICT VALIDATION
    if (
      updateGatewayDto.macAddress &&
      updateGatewayDto.macAddress !== existingGateway.macAddress
    ) {
      try {
        await this.getGatewayUseCase.execute({
          macAddress: updateGatewayDto.macAddress,
        });
        throw new ConflictException(
          `Gateway with macAddress ${updateGatewayDto.macAddress} already exists.`,
        );
      } catch (error) {
        if (!(error instanceof NotFoundException)) {
          this.logger.warn('PUT /gateways', error.message);
          throw new ConflictException(
            `Gateway with macAddress ${updateGatewayDto.macAddress} already exists.`,
          );
        }
      }
    }

    // CHECK THAT THERE IS DATA TO UPDATE
    const { id: _, ...updateData } = updateGatewayDto;
    if (Object.keys(updateData).length === 0) {
      return {
        data: existingGateway,
      };
    }

    // REPOSITORY
    const gatewayRepository: Repository<Gateway> =
      await this.repositoryService.getRepository(Gateway);

    // UPDATE
    const updatedGateway = await RepositoryUtils.save({
      repository: gatewayRepository,
      entity: {
        ...existingGateway,
        ...updateGatewayDto,
      } as Gateway,
      operation: 'updating',
      logger: this.logger,
    });

    // RESPONSE
    return {
      data: updatedGateway,
    };
  }
}
