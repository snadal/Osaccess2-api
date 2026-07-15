import { resolveAccessScopeIds } from './resolve-access-scope-ids.util';

describe('resolveAccessScopeIds', () => {
  it('prefers ids on the primary entity', () => {
    expect(
      resolveAccessScopeIds({
        spaces: [{ id: 1 }, { id: 2 }],
        subSpaces: [{ id: 10 }],
      }),
    ).toEqual({ spaceIds: [1, 2], subSpaceIds: [10] });
  });

  it('falls back to relation id arrays when relations are not loaded', () => {
    expect(
      resolveAccessScopeIds({
        spaceIds: [7],
        subSpaceIds: [70],
      }),
    ).toEqual({ spaceIds: [7], subSpaceIds: [70] });
  });

  it('falls back to the secondary entity when primary scope is empty', () => {
    expect(
      resolveAccessScopeIds(
        { spaces: [], subSpaces: [] },
        { spaces: [{ id: 5 }], subSpaces: [{ id: 50 }] },
      ),
    ).toEqual({ spaceIds: [5], subSpaceIds: [50] });
  });
});
