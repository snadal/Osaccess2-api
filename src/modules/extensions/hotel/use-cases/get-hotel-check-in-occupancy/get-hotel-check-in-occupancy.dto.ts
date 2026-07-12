import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsDate } from 'class-validator';
import { ClassTransformerUtils } from 'src/shared/common/utils';

export class GetHotelCheckInOccupancyDto {
  @ApiProperty({ type: Date })
  @Transform(({ value }) => ClassTransformerUtils.transformToDate(value))
  @IsDate()
  validFrom: Date;

  @ApiProperty({ type: Date })
  @Transform(({ value }) => ClassTransformerUtils.transformToDate(value))
  @IsDate()
  validTo: Date;
}

export class GetHotelCheckInOccupancyResDto {
  spaceIds: number[];
}
