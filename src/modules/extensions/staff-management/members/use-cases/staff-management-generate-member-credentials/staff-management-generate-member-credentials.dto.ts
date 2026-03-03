import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional, IsString } from 'class-validator';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

export class StaffManagementGenerateMemberCredentialsDto {
  @ApiPropertyOptional({
    type: Boolean,
    description: 'Create Keycard Data On Card method',
    example: false,
    default: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  createKeycardDataOnCard?: boolean = false;

  @ApiPropertyOptional({
    type: Boolean,
    description: 'Create Keycard Data On Lock method',
    example: false,
    default: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  createKeycardDataOnLock?: boolean = false;

  @ApiPropertyOptional({
    type: String,
    description:
      'Card UID for KEYCARD_DATA_ON_LOCK. Required when createKeycardDataOnLock is true. Obtained from card reader (e.g. POST /card/uid).',
    example: '3C65D3C2',
  })
  @IsOptional()
  @IsString()
  keycardUid?: string;

  @ApiPropertyOptional({
    type: Boolean,
    description: 'Create Mobile Key method',
    example: true,
    default: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  createMobileKey?: boolean = false;

  @ApiPropertyOptional({
    type: Boolean,
    description: 'Create Pin Code method',
    example: false,
    default: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  createPinCode?: boolean = false;
}
