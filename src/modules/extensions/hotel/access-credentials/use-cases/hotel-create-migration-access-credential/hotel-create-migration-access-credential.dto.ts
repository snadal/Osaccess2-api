import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsNumber,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

/**
 * Hotel migration create — wraps core CreateMigrationAccessCredential
 * with HOTEL extension enforced.
 */
export class HotelCreateMigrationAccessCredentialDto {
  @ApiProperty({ type: Number })
  @Type(() => Number)
  @IsNumber()
  accessPolicyId: number;

  @ApiProperty({
    type: String,
    description:
      'UPSM CardOSAccess JSON string from OSA1 xmldata (AccessCredential.keyResult).',
  })
  @IsString()
  @MinLength(2)
  keyResult: string;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  skipWarningForInvalidLockSlots?: boolean;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  skipWarningForSameAccessKeyCardUID?: boolean;
}
