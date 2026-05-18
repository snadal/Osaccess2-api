import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsArray, IsNumber, IsOptional, IsString } from 'class-validator';
import { IsValidRights } from 'src/modules/core/iam/rights/validators/is-valid-rights.validator';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

export class StaffCreateRoleDto {
  @ApiProperty({
    type: String,
    description: 'Role name (e.g., ROOT, ADMIN)',
  })
  @IsString()
  name: string;

  @ApiProperty({
    type: String,
    isArray: true,
    description: 'IAM rights granted to this role',
  })
  @IsArray()
  @IsString({ each: true })
  @IsValidRights()
  rights: string[];

  @ApiPropertyOptional({
    type: Number,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  userIds?: number[];
}
