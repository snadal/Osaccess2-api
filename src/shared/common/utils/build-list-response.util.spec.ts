import {
  COMMON_PAGINATION_ORDER_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
} from 'src/shared/common/dto/common-pagination.dto';

jest.mock('src/config', () => ({ API_VERSION: 'test-v1' }));

import { buildListResponse } from './build-list-response.util';

interface Item {
  id: number;
}

function makeItems(count: number): Item[] {
  return Array.from({ length: count }, (_, i) => ({ id: i + 1 }));
}

// ── meta.pagination ───────────────────────────────────────────────────────────

describe('buildListResponse — meta.pagination', () => {
  it('returns total, page and limit in meta', () => {
    const result = buildListResponse({
      data: makeItems(5),
      total: 5,
      page: 1,
      limit: 10,
    });
    expect(result.meta.pagination.total).toBe(5);
    expect(result.meta.pagination.page).toBe(1);
    expect(result.meta.pagination.limit).toBe(10);
  });

  it('calculates totalPages correctly', () => {
    const result = buildListResponse({
      data: makeItems(10),
      total: 25,
      page: 1,
      limit: 10,
    });
    expect(result.meta.pagination.totalPages).toBe(3);
  });

  it('totalPages is at least 1 when total is 0', () => {
    const result = buildListResponse({
      data: [],
      total: 0,
      page: 1,
      limit: 10,
    });
    expect(result.meta.pagination.totalPages).toBe(1);
  });

  it('sets totalPages to 0 when limit is 0', () => {
    const result = buildListResponse({
      data: [],
      total: 100,
      page: 1,
      limit: 0,
    });
    expect(result.meta.pagination.totalPages).toBe(0);
  });
});

// ── meta.sort / order ─────────────────────────────────────────────────────────

describe('buildListResponse — meta.sort and meta.order', () => {
  it('defaults sort to ID when not provided', () => {
    const result = buildListResponse({
      data: [],
      total: 0,
      page: 1,
      limit: 10,
    });
    expect(result.meta.sort).toBe(COMMON_PAGINATION_SORT_ENUM.ID);
  });

  it('defaults order to ASC when not provided', () => {
    const result = buildListResponse({
      data: [],
      total: 0,
      page: 1,
      limit: 10,
    });
    expect(result.meta.order).toBe(COMMON_PAGINATION_ORDER_ENUM.ASC);
  });

  it('uses provided sort and order', () => {
    const result = buildListResponse({
      data: [],
      total: 0,
      page: 1,
      limit: 10,
      sort: COMMON_PAGINATION_SORT_ENUM.CREATED_AT,
      order: COMMON_PAGINATION_ORDER_ENUM.DESC,
    });
    expect(result.meta.sort).toBe(COMMON_PAGINATION_SORT_ENUM.CREATED_AT);
    expect(result.meta.order).toBe(COMMON_PAGINATION_ORDER_ENUM.DESC);
  });
});

// ── links ─────────────────────────────────────────────────────────────────────

describe('buildListResponse — links', () => {
  it('always includes self link', () => {
    const result = buildListResponse({
      data: [],
      total: 5,
      page: 1,
      limit: 10,
    });
    expect(result.links.self).toContain('page=1');
    expect(result.links.self).toContain('limit=10');
  });

  it('does not include next on the last page', () => {
    const result = buildListResponse({
      data: makeItems(5),
      total: 5,
      page: 1,
      limit: 10,
    });
    expect(result.links.next).toBeUndefined();
  });

  it('includes next link when there are more pages', () => {
    const result = buildListResponse({
      data: makeItems(10),
      total: 25,
      page: 1,
      limit: 10,
    });
    expect(result.links.next).toContain('page=2');
    expect(result.links.next).toContain('limit=10');
  });

  it('does not include prev on the first page', () => {
    const result = buildListResponse({
      data: makeItems(10),
      total: 25,
      page: 1,
      limit: 10,
    });
    expect(result.links.prev).toBeUndefined();
  });

  it('includes prev link when not on first page', () => {
    const result = buildListResponse({
      data: makeItems(10),
      total: 25,
      page: 2,
      limit: 10,
    });
    expect(result.links.prev).toContain('page=1');
    expect(result.links.prev).toContain('limit=10');
  });

  it('includes first and last when totalPages > 1', () => {
    const result = buildListResponse({
      data: makeItems(10),
      total: 25,
      page: 2,
      limit: 10,
    });
    expect(result.links.first).toContain('page=1');
    expect(result.links.last).toContain('page=3');
  });

  it('does not include first and last when there is only one page', () => {
    const result = buildListResponse({
      data: makeItems(5),
      total: 5,
      page: 1,
      limit: 10,
    });
    expect(result.links.first).toBeUndefined();
    expect(result.links.last).toBeUndefined();
  });

  it('does not include next/prev/first/last when limit is 0', () => {
    const result = buildListResponse({
      data: [],
      total: 100,
      page: 1,
      limit: 0,
    });
    expect(result.links.next).toBeUndefined();
    expect(result.links.prev).toBeUndefined();
    expect(result.links.first).toBeUndefined();
    expect(result.links.last).toBeUndefined();
  });
});

// ── data passthrough ──────────────────────────────────────────────────────────

describe('buildListResponse — data', () => {
  it('passes data array through unchanged', () => {
    const items = makeItems(3);
    const result = buildListResponse({
      data: items,
      total: 3,
      page: 1,
      limit: 10,
    });
    expect(result.data).toBe(items);
  });
});

// ── meta.version ──────────────────────────────────────────────────────────────

describe('buildListResponse — meta.version', () => {
  it('includes the API version from config', () => {
    const result = buildListResponse({
      data: [],
      total: 0,
      page: 1,
      limit: 10,
    });
    expect(result.meta.version).toBe('test-v1');
  });
});
