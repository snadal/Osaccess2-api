import { type OmnilockListGatewaysUseCase } from 'src/modules/integrations/omnilock/modules/gateways/use-cases/omnilock-list-gateways/omnilock-list-gateways.use-case';
import { extractOmnilockPaginatedList } from 'src/modules/integrations/omnilock/shared/omnilock-paginated-list.util';

export interface OmnilockGatewayListEntry {
  gatewayMac?: string;
  gatewayName?: string;
  gatewayVersion?: number;
  gatewayId?: number;
  isOnline?: boolean;
}

export async function fetchAllOmnilockGateways(params: {
  omnilockListGatewaysUseCase: OmnilockListGatewaysUseCase;
  clientId?: string;
  token?: string;
  itemsPerPage?: number;
}): Promise<OmnilockGatewayListEntry[]> {
  const { omnilockListGatewaysUseCase, clientId, token } = params;
  const itemsPerPage = params.itemsPerPage ?? 100;
  const allGateways: OmnilockGatewayListEntry[] = [];
  let currentPage = 1;
  let totalPages = 1;

  do {
    const response = await omnilockListGatewaysUseCase.execute({
      clientId,
      token,
      itemsPerPage,
      firstPage: currentPage,
    });

    const list = extractOmnilockPaginatedList<OmnilockGatewayListEntry>(
      response.data as Record<string, unknown>,
    );
    allGateways.push(...list);

    const payload = response.data as Record<string, unknown>;
    const nested = payload.data as Record<string, unknown> | undefined;
    totalPages = Number(payload.pages ?? nested?.pages) || currentPage;
    currentPage += 1;
  } while (currentPage <= totalPages);

  return allGateways;
}
