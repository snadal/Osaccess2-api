import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsEnum, IsOptional } from 'class-validator';
import { TENANT_ENTITY_FIELDS_ENUM } from 'src/lib/constants/entity-enum.constant';
import { ClassTransformerUtils } from 'src/lib/utils/class-transformer/class-transformer.utils';

export class GetTenantDto {
  @ApiProperty({
    enum: TENANT_ENTITY_FIELDS_ENUM,
    isArray: true,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(TENANT_ENTITY_FIELDS_ENUM, { each: true })
  fields?: TENANT_ENTITY_FIELDS_ENUM[];

  /*
   * For admin/internal access to sensitive tenant data.
   * The first security layer is not allowing it through fields in the DTO.
   * The second security layer is the includeSensitiveData option only for middleware. Hidden from Swagger.
   * The third security layer is in the controller, removes hidden fields from the response, if they were to pass through the controller.
   */
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  includeSensitiveData?: boolean;
}
