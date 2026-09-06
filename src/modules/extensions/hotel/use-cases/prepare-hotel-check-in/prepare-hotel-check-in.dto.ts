import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsDate,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { GenerateCardUpsmParamsOutput } from 'src/lib/cardosaccess/generate-card-upsm-params.lib';
import { ClassTransformerUtils } from 'src/shared/common/utils';

export class PrepareHotelCheckInDto {
  @ApiProperty({ type: Date })
  @Transform(({ value }) => ClassTransformerUtils.transformToDate(value))
  @IsDate()
  validFrom: Date;

  @ApiProperty({ type: Date })
  @Transform(({ value }) => ClassTransformerUtils.transformToDate(value))
  @IsDate()
  validTo: Date;

  @ApiPropertyOptional({ type: Number, isArray: true })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  spaceIds?: number[];

  @ApiPropertyOptional({ type: Number, isArray: true })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  subSpaceIds?: number[];

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsString()
  keycardUid?: string;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  skipWarningForConflictingAccessPolicies?: boolean;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  invalidateConflictingAccessPolicies?: boolean;
}

export type PrepareHotelCheckInStatus = 'ready' | 'awaiting_uid';

export class PrepareHotelCheckInResDto {
  precheckinId: null;
  inputHash: string;
  status: PrepareHotelCheckInStatus;
  upsm: GenerateCardUpsmParamsOutput | null;
  lockSlotIds: number[];
  conflicts: null;
}
