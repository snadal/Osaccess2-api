import { extractOmnilockPaginatedList } from './omnilock-paginated-list.util';

describe('extractOmnilockPaginatedList', () => {
  it('returns list from root payload', () => {
    expect(
      extractOmnilockPaginatedList({
        list: [{ lockId: 1 }],
        total: 1,
      }),
    ).toEqual([{ lockId: 1 }]);
  });

  it('returns list from nested data payload', () => {
    expect(
      extractOmnilockPaginatedList({
        errcode: 0,
        data: {
          list: [{ lockId: 2 }],
          total: 1,
        },
      }),
    ).toEqual([{ lockId: 2 }]);
  });

  it('returns empty array when list is missing', () => {
    expect(extractOmnilockPaginatedList({ errcode: 0 })).toEqual([]);
    expect(extractOmnilockPaginatedList(null)).toEqual([]);
  });
});
