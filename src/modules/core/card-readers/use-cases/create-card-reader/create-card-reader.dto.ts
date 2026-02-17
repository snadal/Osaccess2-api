import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsOptional, IsString } from 'class-validator';
import { ClassTransformerUtils } from 'src/shared/common/utils';

export class CreateCardReaderDto {
  @ApiPropertyOptional({
    type: String,
    description: 'Type of the card reader',
  })
  @IsOptional()
  @IsString()
  type?: string;

  @ApiPropertyOptional({
    type: String,
    description: 'Name of the card reader',
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({
    type: String,
    description: 'Description of the card reader',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    type: String,
    description: 'URL of the card reader',
  })
  @IsOptional()
  @IsString()
  url?: string;

  @ApiPropertyOptional({
    type: String,
    description: 'MAC address of the card reader',
  })
  @IsOptional()
  @IsString()
  mac?: string;

  @ApiProperty({
    type: Boolean,
    default: false,
    description: 'Whether the card reader is ACR',
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @Type(() => Boolean)
  @IsBoolean()
  isACR?: boolean = false;

  @ApiPropertyOptional({
    type: Boolean,
    default: false,
    description: 'Whether this card reader is the default recorder to use',
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @Type(() => Boolean)
  @IsBoolean()
  isDefault?: boolean;
}
