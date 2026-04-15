import {
  ConflictException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { GatewaySlot } from 'src/modules/core/facilities/gateway-slots/entities/gateway-slot.entity';
import { CreateGatewaySlotUseCase } from 'src/modules/core/facilities/gateway-slots/use-cases/create-gateway-slot/create-gateway-slot.use-case';
import { Gateway } from 'src/modules/core/facilities/gateways/entities/gateway.entity';
import { CreateGatewayUseCase } from 'src/modules/core/facilities/gateways/use-cases/create-gateway/create-gateway.use-case';
import { GetGatewayUseCase } from 'src/modules/core/facilities/gateways/use-cases/get-gateway/get-gateway.use-case';
import { UpdateGatewayUseCase } from 'src/modules/core/facilities/gateways/use-cases/update-gateway/update-gateway.use-case';
import { OmnilockListGatewaysResponseDto } from 'src/modules/integrations/omnilock/modules/gateways/use-cases/omnilock-list-gateways/omnilock-list-gateways.dto';
import { OmnilockListGatewaysUseCase } from 'src/modules/integrations/omnilock/modules/gateways/use-cases/omnilock-list-gateways/omnilock-list-gateways.use-case';
import { CommonSingleResponseDto } from 'src/shared/common/dto/common-response.dto';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

export interface FacilitiesManagementPullGatewaysData {
  totalFromOmnilock: number;
  existingInCore: number;
  createdGatewaySlots: number;
  createdGateways: number;
  skippedWithoutMac: number;
}

@Injectable({ scope: Scope.REQUEST })
export class FacilitiesManagementPullGatewaysUseCase {
  private static readonly OMNILOCK_ITEMS_PER_PAGE = 100;

  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly omnilockListGatewaysUseCase: OmnilockListGatewaysUseCase,
    private readonly getGatewayUseCase: GetGatewayUseCase,
    private readonly createGatewaySlotUseCase: CreateGatewaySlotUseCase,
    private readonly createGatewayUseCase: CreateGatewayUseCase,
    private readonly updateGatewayUseCase: UpdateGatewayUseCase,
  ) {}

  async execute(): Promise<
    CommonSingleResponseDto<FacilitiesManagementPullGatewaysData>
  > {
    const omnilockGateways = await this.fetchAllOmnilockGateways(
      FacilitiesManagementPullGatewaysUseCase.OMNILOCK_ITEMS_PER_PAGE,
    );

    const result: FacilitiesManagementPullGatewaysData = {
      totalFromOmnilock: omnilockGateways.length,
      existingInCore: 0,
      createdGatewaySlots: 0,
      createdGateways: 0,
      skippedWithoutMac: 0,
    };

    for (const omnilockGateway of omnilockGateways) {
      const externalId = this.toNumberOrUndefined(omnilockGateway.gatewayId);
      const macAddress = omnilockGateway.gatewayMac?.trim();

      const existingGateway = await this.findExistingGateway({
        externalId,
        macAddress,
      });

      if (existingGateway) {
        result.existingInCore += 1;
        continue;
      }

      if (!macAddress) {
        result.skippedWithoutMac += 1;
        continue;
      }

      const baseSlotName =
        omnilockGateway.gatewayName?.trim() ||
        `Omnilock Gateway ${externalId ?? macAddress}`;
      const gatewaySlot = await this.createGatewaySlotWithFallbackName({
        baseSlotName,
        externalId,
        macAddress,
      });
      result.createdGatewaySlots += 1;

      const createdGateway = await this.createGatewayUseCase.execute({
        macAddress,
        gatewaySlotId: gatewaySlot.id,
      });
      result.createdGateways += 1;

      await this.updateGatewayUseCase.execute({
        id: createdGateway.data.id,
        externalId,
        name: omnilockGateway.gatewayName?.trim(),
        alias: gatewaySlot.name,
        version: omnilockGateway.gatewayVersion?.toString(),
      });
    }

    return { data: result };
  }

  private async fetchAllOmnilockGateways(
    itemsPerPage: number,
  ): Promise<NonNullable<OmnilockListGatewaysResponseDto['list']>> {
    const allGateways: NonNullable<OmnilockListGatewaysResponseDto['list']> =
      [];
    let currentPage = 1;
    let totalPages = 1;

    do {
      const response = await this.omnilockListGatewaysUseCase.execute({
        itemsPerPage,
        firstPage: currentPage,
      });

      const list = response.data.list ?? [];
      allGateways.push(...list);

      totalPages = response.data.pages ?? currentPage;
      currentPage += 1;
    } while (currentPage <= totalPages);

    return allGateways;
  }

  private async findExistingGateway(params: {
    externalId?: number;
    macAddress?: string;
  }): Promise<Gateway | null> {
    const { externalId, macAddress } = params;

    if (externalId !== undefined) {
      try {
        const response = await this.getGatewayUseCase.execute({ externalId });
        return response.data;
      } catch (error) {
        if (!(error instanceof NotFoundException)) {
          throw error;
        }
      }
    }

    if (macAddress) {
      try {
        const response = await this.getGatewayUseCase.execute({ macAddress });
        return response.data;
      } catch (error) {
        if (!(error instanceof NotFoundException)) {
          throw error;
        }
      }
    }

    return null;
  }

  private async createGatewaySlotWithFallbackName(params: {
    baseSlotName: string;
    externalId?: number;
    macAddress: string;
  }): Promise<GatewaySlot> {
    const { baseSlotName, externalId, macAddress } = params;
    const fallbackToken = externalId ?? macAddress;
    const namesToTry = [
      baseSlotName,
      `${baseSlotName} (${fallbackToken})`,
      `Omnilock Gateway ${fallbackToken}`,
    ];

    let lastConflictError: ConflictException | null = null;

    for (const name of namesToTry) {
      try {
        const response = await this.createGatewaySlotUseCase.execute({
          name,
          description: `Auto-created from Omnilock gateway ${fallbackToken}`,
        });
        return response.data;
      } catch (error) {
        if (error instanceof ConflictException) {
          lastConflictError = error;
          continue;
        }
        throw error;
      }
    }

    this.logger.warn(
      this.constructor.name,
      `Unable to create gateway slot due to repeated name conflicts for token ${fallbackToken}.`,
    );
    throw (
      lastConflictError ??
      new ConflictException('Unable to create gateway slot.')
    );
  }

  private toNumberOrUndefined(value: unknown): number | undefined {
    if (value === null || value === undefined) {
      return undefined;
    }
    const numberValue = Number(value);
    return Number.isNaN(numberValue) ? undefined : numberValue;
  }
}
