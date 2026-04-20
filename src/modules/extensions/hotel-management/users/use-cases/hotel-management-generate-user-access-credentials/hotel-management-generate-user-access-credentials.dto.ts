import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional, IsString } from 'class-validator';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

export class HotelManagementGenerateUserAccessCredentialsDto {
  @ApiPropertyOptional({
    type: Boolean,
    description: 'Create AccessKeycard Data On Card access-credential',
    example: false,
    default: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  createAccessKeycardDataOnCard?: boolean = false;

  @ApiPropertyOptional({
    type: Boolean,
    description: 'Create AccessKeycard Data On Lock access-credential',
    example: false,
    default: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  createAccessKeycardDataOnLock?: boolean = false;

  @ApiPropertyOptional({
    type: String,
    description:
      'Card UID for ACCESS_KEYCARD_DATA_ON_LOCK. Required when createAccessKeycardDataOnLock is true. Obtained from card reader (e.g. POST /card/uid).',
    example: '3C65D3C2',
  })
  @IsOptional()
  @IsString()
  keycardUid?: string;

  @ApiPropertyOptional({
    type: Boolean,
    description: 'Create Mobile AccessKey access-credential',
    example: true,
    default: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  createMobileAccessKey?: boolean = false;

  @ApiPropertyOptional({
    type: Boolean,
    description: 'Create Pin Code access-credential',
    example: false,
    default: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  createPinCode?: boolean = false;
}
