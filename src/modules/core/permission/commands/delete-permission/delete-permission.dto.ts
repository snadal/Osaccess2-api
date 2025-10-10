import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsBoolean, IsNumber, IsOptional } from 'class-validator';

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
