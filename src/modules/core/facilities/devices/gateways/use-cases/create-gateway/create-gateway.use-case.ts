import { Injectable, Scope } from '@nestjs/common';
import { Gateway } from 'src/modules/core/facilities/devices/gateways/entities/gateway.entity';
import { CreateGatewayDto } from 'src/modules/core/facilities/devices/gateways/use-cases/create-gateway/create-gateway.dto';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

@Injectable({ scope: Scope.REQUEST })
export class CreateGatewayUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    createGatewayDto: CreateGatewayDto,
  ): Promise<CommonSingleResponseDto<Gateway>> {
    const { macAddress } = createGatewayDto;

    ValidationUtils.validateRequiredFields({
      macAddress,
    });

    const gatewayRepository: Repository<Gateway> =
      await this.repositoryService.getRepository(Gateway);

    await RepositoryUtils.checkConflictByFieldName({
      repository: gatewayRepository,
      value: macAddress,
      fieldName: 'macAddress',
      logger: this.logger,
    });

    const createdGatewayModel = gatewayRepository.create({
      macAddress,
    });

    const savedGateway = await RepositoryUtils.save({
      repository: gatewayRepository,
      entity: createdGatewayModel,
      operation: 'creating',
      logger: this.logger,
    });

    return { data: savedGateway };
  }
}
