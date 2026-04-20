import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional } from 'class-validator';
import { ClassTransformerUtils } from 'src/shared/common/utils';

export class SessionManagementGetSessionDto {
  @ApiPropertyOptional({
    description:
      'Include sensitive tenant data (omnilock access-credentials, hotel data, etc.)',
    type: Boolean,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  includeTenantSensitiveData?: boolean;

  @ApiPropertyOptional({
    description: 'Include sensitive user fields (email, omnilock, etc.)',
    type: Boolean,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  includeUserSensitiveFields?: boolean;
}
