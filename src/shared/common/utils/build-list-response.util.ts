import { API_VERSION } from 'src/config';
import {
  COMMON_PAGINATION_ORDER_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
} from 'src/shared/common/dto/common-pagination.dto';
import { type CommonListResponseDto } from 'src/shared/common/dto/common-response.dto';

/**
 * Parameters for building the standard list response
 */
export interface BuildListResponseParams<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  sort?: COMMON_PAGINATION_SORT_ENUM;
  order?: COMMON_PAGINATION_ORDER_ENUM;
}

/**
 * Builds the standard response for list endpoints
 * Implements the standard format defined in osadmin2-api-standards.md
 *
 * @param params - Parameters for building the response
 * @returns Standard response with data and meta
 */
export function buildListResponse<T>(
  params: BuildListResponseParams<T>,
): CommonListResponseDto<T> {
  const {
    data,
    total,
    page,
    limit,
    sort = COMMON_PAGINATION_SORT_ENUM.ID,
    order = COMMON_PAGINATION_ORDER_ENUM.ASC,
  } = params;

  // Calculate pagination metadata
  let totalPages = 1;
  let hasNext = false;
  let hasPrev = false;

  if (limit > 0) {
    totalPages = Math.max(1, Math.ceil(total / limit));
    hasNext = page < totalPages;
    hasPrev = page > 1;
  }
  if (limit === 0) {
    totalPages = 0;
    hasNext = false;
    hasPrev = false;
  }

  return {
    data,
    meta: {
      pagination: {
        total,
        page: limit > 0 ? page : 1,
        limit: limit > 0 ? limit : limit === 0 ? 0 : total,
        totalPages,
      },
      timestamp: new Date().toISOString(),
      version: API_VERSION,
      sort: sort || COMMON_PAGINATION_SORT_ENUM.ID,
      order: order ?? COMMON_PAGINATION_ORDER_ENUM.ASC,
    },
    links: (() => {
      const links: {
        self: string;
        next?: string;
        prev?: string;
        first?: string;
        last?: string;
      } = {
        self: `?page=${limit > 0 ? page : 1}&limit=${limit > 0 ? limit : limit === 0 ? 0 : total}`,
      };
      if (limit > 0) {
        if (hasNext) {
          links.next = `?page=${page + 1}&limit=${limit}`;
        }
        if (hasPrev) {
          links.prev = `?page=${page - 1}&limit=${limit}`;
        }
        if (totalPages > 1) {
          links.first = `?page=1&limit=${limit}`;
          links.last = `?page=${totalPages}&limit=${limit}`;
        }
      }
      return links;
    })(),
  };
}
