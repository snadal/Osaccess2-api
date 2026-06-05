import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsNumber } from 'class-validator';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

export class SetRoomDefaultCommonAreasDto {
  @ApiProperty({ type: Number, isArray: true })
  @Transform(({ value }) => ClassTransformerUtils.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  commonAreaIds: number[];
}
