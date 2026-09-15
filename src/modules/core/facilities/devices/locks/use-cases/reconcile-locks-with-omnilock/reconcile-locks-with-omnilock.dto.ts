import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional } from 'class-validator';
import { ClassTransformerUtils } from 'src/shared/common/utils';

export class ReconcileLocksWithOmnilockDto {
  @ApiPropertyOptional({
    description:
      'When true, report zombies without soft-deleting or unlinking them.',
    example: false,
    default: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  dryRun?: boolean;
}

export interface ReconcileLocksWithOmnilockLockSummary {
  id: number;
  externalId: string | null;
  lockSlotId?: number | null;
  macAddress?: string | null;
  alias?: string | null;
}

export interface ReconcileLocksWithOmnilockOmnilockOnlySummary {
  lockId: string;
  lockMac?: string | null;
  lockAlias?: string | null;
}

export interface ReconcileLocksWithOmnilockData {
  dryRun: boolean;
  skipped: boolean;
  reason?: string;
  omnilockCount: number;
  localActiveCount: number;
  removed: ReconcileLocksWithOmnilockLockSummary[];
  kept: ReconcileLocksWithOmnilockLockSummary[];
  omnilockOnly: ReconcileLocksWithOmnilockOmnilockOnlySummary[];
}
