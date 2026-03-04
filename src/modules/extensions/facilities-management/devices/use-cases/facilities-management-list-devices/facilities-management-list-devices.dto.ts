import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional } from 'class-validator';
import { CommonPaginationDto } from 'src/shared/common/dto/common-pagination.dto';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

export class FacilitiesManagementListDevicesDto extends CommonPaginationDto {
  @ApiPropertyOptional({
    type: Boolean,
    description: 'Include soft-deleted records for gateways and card readers',
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  includeDeleted?: boolean;
}
