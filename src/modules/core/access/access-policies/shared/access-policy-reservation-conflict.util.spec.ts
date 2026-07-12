import { SPACE_ENTITY_TYPE_ENUM } from 'src/modules/core/facilities/infrastructure/spaces/entities/space.entity';

import {
  accessPoliciesConflictOnTargets,
  accessPolicyDateRangesOverlap,
  isSpaceEligibleForHotelCheckin,
  resolveConflictTargetIds,
} from './access-policy-reservation-conflict.util';

describe('access-policy-reservation-conflict.util', () => {
  describe('accessPolicyDateRangesOverlap', () => {
    it('returns true when ranges overlap', () => {
      expect(
        accessPolicyDateRangesOverlap(
          new Date('2026-07-10T14:00:00Z'),
          new Date('2026-07-12T12:00:00Z'),
          new Date('2026-07-11T14:00:00Z'),
          new Date('2026-07-13T12:00:00Z'),
        ),
      ).toBe(true);
    });

    it('returns false when ranges are adjacent without overlap', () => {
      expect(
        accessPolicyDateRangesOverlap(
          new Date('2026-07-10T14:00:00Z'),
          new Date('2026-07-12T12:00:00Z'),
          new Date('2026-07-12T12:00:00Z'),
          new Date('2026-07-14T12:00:00Z'),
        ),
      ).toBe(false);
    });
  });

  describe('isSpaceEligibleForHotelCheckin', () => {
    it('excludes inactive, private, and office-only common areas', () => {
      expect(
        isSpaceEligibleForHotelCheckin({
          type: SPACE_ENTITY_TYPE_ENUM.ROOM,
          isPrivate: true,
          canBeReserved: true,
          isActive: true,
        } as never),
      ).toBe(false);

      expect(
        isSpaceEligibleForHotelCheckin({
          type: SPACE_ENTITY_TYPE_ENUM.ROOM,
          isPrivate: false,
          canBeReserved: false,
          isActive: false,
        } as never),
      ).toBe(false);

      expect(
        isSpaceEligibleForHotelCheckin({
          type: SPACE_ENTITY_TYPE_ENUM.ROOM,
          isPrivate: false,
          canBeReserved: false,
          isActive: true,
        } as never),
      ).toBe(true);

      expect(
        isSpaceEligibleForHotelCheckin({
          type: SPACE_ENTITY_TYPE_ENUM.COMMON_AREA,
          isPrivate: false,
          canBeReserved: true,
          isActive: true,
        } as never),
      ).toBe(false);
    });
  });

  describe('resolveConflictTargetIds', () => {
    it('includes hotel-checkin eligible spaces and their subspaces', () => {
      const result = resolveConflictTargetIds(
        [
          {
            id: 1,
            type: SPACE_ENTITY_TYPE_ENUM.ROOM,
            canBeReserved: false,
            isPrivate: false,
            isActive: true,
          } as never,
          {
            id: 2,
            type: SPACE_ENTITY_TYPE_ENUM.COMMON_AREA,
            canBeReserved: true,
            isPrivate: false,
            isActive: true,
          } as never,
        ],
        [{ id: 10, spaceId: 1 } as never, { id: 11, spaceId: 2 } as never],
      );

      expect(result.spaceIds).toEqual([1]);
      expect(result.subSpaceIds).toEqual([10]);
    });
  });

  describe('accessPoliciesConflictOnTargets', () => {
    it('detects overlapping space ids', () => {
      expect(
        accessPoliciesConflictOnTargets(
          {
            spaceIds: [5],
          } as never,
          [5],
          [],
        ),
      ).toBe(true);
    });

    it('returns false when there is no overlap', () => {
      expect(
        accessPoliciesConflictOnTargets(
          {
            spaceIds: [5],
          } as never,
          [9],
          [],
        ),
      ).toBe(false);
    });
  });
});
