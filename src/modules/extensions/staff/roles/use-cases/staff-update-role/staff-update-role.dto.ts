import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsArray,
  IsNumber,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';
import { IsValidRights } from 'src/modules/core/iam/rights/validators/is-valid-rights.validator';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

/** Request body for {@code PUT .../extensions/staff/roles/:id}. Resource id is only in the URL path, not in JSON. */
export class StaffUpdateRoleDto {
  @ApiPropertyOptional({
    type: String,
  })
  @IsOptional()
  @IsString()
  @MinLength(1, { message: 'Name cannot be empty' })
  name?: string;

  @ApiPropertyOptional({
    type: String,
    isArray: true,
    description: 'IAM rights granted to this role',
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @IsValidRights()
  rights?: string[];

  @ApiPropertyOptional({
    type: Number,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  userIds?: number[];
}

/** Validated body plus route {@code id} (controller merges before core update). */
export type StaffUpdateRoleCommand = StaffUpdateRoleDto & { id: number };
