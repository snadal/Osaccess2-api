import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { ArrayNotEmpty, IsNumber, IsOptional } from 'class-validator';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

export class RemoveSpacesFromSpaceGroupDto {
  @ApiProperty({
    type: Number,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  id?: number;

  @ApiProperty({
    type: Number,
    isArray: true,
  })
  @Transform(({ value }) => ClassTransformerUtils.transformToNumberArray(value))
  @ArrayNotEmpty()
  @IsNumber({}, { each: true })
  spaceIds: number[];
}
