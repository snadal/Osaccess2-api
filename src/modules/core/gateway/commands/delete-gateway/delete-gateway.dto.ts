import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsBoolean, IsOptional } from 'class-validator';

export class DeleteGatewayDto {
  @IsOptional()
  @Type(() => Number)
  id: number;

  @ApiProperty({
    type: Boolean,
    required: false,
    default: true,
    description: 'Whether to cascade delete related entities',
  })
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  cascade?: boolean = true;
}
