import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsArray, IsNumber, IsOptional, IsString } from 'class-validator';
import { ClassTransformerUtils } from 'src/shared/common/utils';

export class CreateApiKeyDto {
  @ApiProperty({
    type: String,
    description: 'The API key value (must be unique)',
  })
  @IsString()
  key: string;

  @ApiPropertyOptional({
    type: String,
    description: 'Name/description of the API key',
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({
    type: String,
    description: 'Description of the API key',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    type: [String],
    description: 'Permissions associated with the API key',
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsArray()
  @IsString({ each: true })
  permissions?: string[];

  @ApiPropertyOptional({
    type: Number,
    description: 'User ID associated with the API key',
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  userId?: number;
}
