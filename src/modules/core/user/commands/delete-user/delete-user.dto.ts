import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsBoolean, IsNumber, IsOptional } from 'class-validator';

export class DeleteUserDto {
  @ApiProperty({
    type: Number,
    example: 1,
    description: 'ID of the user to delete',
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
  @Type(() => Boolean)
  cascade?: boolean = true;
}
