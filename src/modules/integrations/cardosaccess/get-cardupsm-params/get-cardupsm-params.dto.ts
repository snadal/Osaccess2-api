import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsDate,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { CardUpsmBlackListInputEntry } from 'src/lib/cardosaccess/generate-card-upsm-params.lib';
import { ClassTransformerUtils } from 'src/shared/common/utils';

export class GetCardOsAccessCardUpsmParamsDto {
  @ApiProperty({
    type: Number,
    isArray: true,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  lockSlotIds?: number[];

  @ApiProperty({
    type: String,
    isArray: true,
    required: false,
    description:
      'Hex card UIDs to ban on the target lock(s). Each UID uses validTo as blackList endDate (integrator/tests).',
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsString({ each: true })
  blackListUids?: string[];

  @ApiProperty({
    type: String,
    required: false,
    description:
      'UID of the card being encoded (decimal or hex). Excluded from blackList so the same physical card is not revoked.',
  })
  @IsOptional()
  @IsString()
  excludeCardUid?: string;

  @ApiProperty({ type: Date })
  @Transform(({ value }) => ClassTransformerUtils.transformToDate(value))
  @IsDate()
  validFrom: Date;

  @ApiProperty({ type: Date })
  @Transform(({ value }) => ClassTransformerUtils.transformToDate(value))
  @IsDate()
  validTo: Date;

  @ApiProperty({ type: Boolean })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  allowLockOut: boolean;

  @ApiProperty({ type: Boolean })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  skipWarning: boolean;

  /** Resolved by orchestrators with per-UID validTo — not a query param. */
  blackList?: CardUpsmBlackListInputEntry[];
}
