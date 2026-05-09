import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import { Gateway } from 'src/modules/core/devices/gateways/entities/gateway.entity';
import { CreateGatewayUseCase } from 'src/modules/core/devices/gateways/use-cases/create-gateway/create-gateway.use-case';
import { GetGatewayUseCase } from 'src/modules/core/devices/gateways/use-cases/get-gateway/get-gateway.use-case';
import { UpdateGatewayUseCase } from 'src/modules/core/devices/gateways/use-cases/update-gateway/update-gateway.use-case';
import { OmnilockListGatewaysResponseDto } from 'src/modules/integrations/omnilock/modules/gateways/use-cases/omnilock-list-gateways/omnilock-list-gateways.dto';
import { OmnilockListGatewaysUseCase } from 'src/modules/integrations/omnilock/modules/gateways/use-cases/omnilock-list-gateways/omnilock-list-gateways.use-case';
import { CommonSingleResponseDto } from 'src/shared/common/dto/common-response.dto';

export interface FacilitiesManagementPullGatewaysData {
  totalFromOmnilock: number;
  existingInCore: number;
  createdGateways: number;
  skippedWithoutMac: number;
}

@Injectable({ scope: Scope.REQUEST })
export class FacilitiesManagementPullGatewaysUseCase {
  private static readonly OMNILOCK_ITEMS_PER_PAGE = 100;

  constructor(
    private readonly omnilockListGatewaysUseCase: OmnilockListGatewaysUseCase,
    private readonly getGatewayUseCase: GetGatewayUseCase,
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

      const alias =
        omnilockGateway.gatewayName?.trim() ||
        `Omnilock Gateway ${externalId ?? macAddress}`;

      const createdGateway = await this.createGatewayUseCase.execute({
        macAddress,
      });
      result.createdGateways += 1;

      await this.updateGatewayUseCase.execute({
        id: createdGateway.data.id,
        externalId,
        name: omnilockGateway.gatewayName?.trim(),
        alias,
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

  private toNumberOrUndefined(value: unknown): number | undefined {
    if (value === null || value === undefined) {
      return undefined;
    }
    const numberValue = Number(value);
    return Number.isNaN(numberValue) ? undefined : numberValue;
  }
}
