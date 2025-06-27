import { IsOptional, IsBoolean, IsNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class DeletePermissionDto {
  @ApiProperty({
    type: Number,
    required: true,
    description: 'Permission ID to delete',
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  id: number;

  @ApiProperty({
    type: Boolean,
    required: false,
    default: true,
    description: 'Whether to cascade delete related entities',
  })
  @IsOptional()
  @IsBoolean()
  cascade?: boolean = true;
}
