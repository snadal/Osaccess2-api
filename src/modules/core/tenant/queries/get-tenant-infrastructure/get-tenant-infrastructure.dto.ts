import { IsEnum, IsOptional } from 'class-validator';
import { BLOCK_ENTITY_TYPE_ENUM } from 'src/lib/constants/enum.constant';

export class GetTenantInfrastructureDto {
  @IsOptional()
  @IsEnum(BLOCK_ENTITY_TYPE_ENUM)
  type: BLOCK_ENTITY_TYPE_ENUM;
}
