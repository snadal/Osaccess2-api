import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional, IsString } from 'class-validator';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

export class HotelGenerateUserAccessCredentialsDto {
  @ApiPropertyOptional({
    type: Boolean,
    description: 'Create Keycard Offline access-credential',
    example: false,
    default: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  createKeycardOffline?: boolean = false;

  @ApiPropertyOptional({
    type: Boolean,
    description: 'Create Keycard Online access-credential',
    example: false,
    default: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  createKeycardOnline?: boolean = false;

  @ApiPropertyOptional({
    type: String,
    description:
      'Card UID for KEYCARD_ONLINE. Required when createKeycardOnline is true. Obtained from card reader (e.g. POST /card/uid).',
    example: '3C65D3C2',
  })
  @IsOptional()
  @IsString()
  keycardUid?: string;

  @ApiPropertyOptional({
    type: Boolean,
    description: 'Create Mobile Key access-credential',
    example: true,
    default: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  createMobileKey?: boolean = false;

  @ApiPropertyOptional({
    type: Boolean,
    description: 'Create Pin Code Online access-credential',
    example: false,
    default: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  createPinCodeOnline?: boolean = false;

  /** @deprecated Use createPinCodeOnline */
  @ApiPropertyOptional({ type: Boolean, deprecated: true })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  createPinCode?: boolean = false;

  @ApiPropertyOptional({
    type: Boolean,
    description: 'Create Pin Code Offline access-credential',
    example: false,
    default: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  createPinCodeOffline?: boolean = false;
}
