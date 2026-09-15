import { type OmnilockListLocksUseCase } from 'src/modules/integrations/omnilock/modules/locks/use-cases/omnilock-list-locks/omnilock-list-locks.use-case';
import { extractOmnilockPaginatedList } from 'src/modules/integrations/omnilock/shared/omnilock-paginated-list.util';

export interface OmnilockLockListEntry {
  lockId?: number;
  lockMac?: string;
  lockName?: string;
  lockAlias?: string;
}

export async function fetchAllOmnilockLocks(params: {
  omnilockListLocksUseCase: OmnilockListLocksUseCase;
  clientId?: string;
  token?: string;
  itemsPerPage?: number;
}): Promise<OmnilockLockListEntry[]> {
  const { omnilockListLocksUseCase, clientId, token } = params;
  const itemsPerPage = params.itemsPerPage ?? 100;
  const allLocks: OmnilockLockListEntry[] = [];
  let currentPage = 1;
  let totalPages = 1;

  do {
    const response = await omnilockListLocksUseCase.execute({
      clientId,
      token,
      itemsPerPage,
      firstPage: currentPage,
    });

    const list = extractOmnilockPaginatedList<OmnilockLockListEntry>(
      response.data as Record<string, unknown>,
    );
    allLocks.push(...list);

    const payload = response.data as Record<string, unknown>;
    const nested = payload.data as Record<string, unknown> | undefined;
    totalPages = Number(payload.pages ?? nested?.pages) || currentPage;
    currentPage += 1;
  } while (currentPage <= totalPages);

  return allLocks;
}
