import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';
import { ClassTransformerUtils } from 'src/lib/utils/class-transformer/class-transformer.utils';

export class GetExtensionSettingsDto {
  @ApiProperty({
    type: Number,
    required: false,
    description: 'ID único de la configuración de extensión',
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumber(value))
  @IsNumber()
  id?: number;

  @ApiProperty({
    type: String,
    required: false,
    description: 'Nombre de la configuración de extensión',
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({
    type: String,
    required: false,
    description: 'Email asociado a la configuración de extensión',
  })
  @IsOptional()
  @IsString()
  email?: string;
}
