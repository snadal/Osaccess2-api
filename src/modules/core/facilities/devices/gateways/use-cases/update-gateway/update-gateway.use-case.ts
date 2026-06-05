import {
  ConflictException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { Gateway } from 'src/modules/core/facilities/devices/gateways/entities/gateway.entity';
import { GetGatewayUseCase } from 'src/modules/core/facilities/devices/gateways/use-cases/get-gateway/get-gateway.use-case';
import { UpdateGatewayDto } from 'src/modules/core/facilities/devices/gateways/use-cases/update-gateway/update-gateway.dto';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

@Injectable({ scope: Scope.REQUEST })
export class UpdateGatewayUseCase {
  constructor(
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

    const name = updateGatewayDto.name?.trim();
    if (name === undefined) {
      return {
        data: existingGateway,
      };
    }

    // REPOSITORY
    const gatewayRepository: Repository<Gateway> =
      await this.repositoryService.getRepository(Gateway);

    // UPDATE — only display name is editable; Omnilock fields stay read-only

    await RepositoryUtils.update({
      repository: gatewayRepository,
      criteria: id,
      partialEntity: { name },
      operation: 'updating',
      logger: this.logger,
    });

    // GET UPDATED GATEWAY
    const updatedGatewayResponse = await this.getGatewayUseCase.execute({ id });
    const updated = updatedGatewayResponse.data;

    // RESPONSE
    return {
      data: updated,
    };
  }
}
