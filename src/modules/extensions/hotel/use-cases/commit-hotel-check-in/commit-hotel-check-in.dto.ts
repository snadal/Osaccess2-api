import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { Allow, IsBoolean, IsNotEmpty, IsString } from 'class-validator';
import { ClassTransformerUtils } from 'src/shared/common/utils';

import { GenerateHotelCheckInDto } from '../generate-hotel-check-in/generate-hotel-check-in.dto';

export class CommitHotelCheckInDto extends GenerateHotelCheckInDto {
  @ApiProperty({
    description: 'SHA-256 from POST /check-in/prepare for this stay + UPSM.',
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  inputHash: string;

  @ApiProperty({
    description:
      'UPSM payload returned by prepare. Must match the hashed fingerprint.',
  })
  @Allow()
  upsm: unknown;

  @ApiProperty({
    description: 'Must be true: the physical card was encoded before commit.',
    type: Boolean,
  })
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  cardEncoded: boolean;

  @ApiPropertyOptional({
    description: 'Lock slot ids from prepare. Recalculated on the server.',
    type: Number,
    isArray: true,
  })
  lockSlotIds?: number[];
}
