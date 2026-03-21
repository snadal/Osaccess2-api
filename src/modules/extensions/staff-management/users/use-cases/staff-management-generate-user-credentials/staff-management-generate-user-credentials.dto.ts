import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsNumber, IsOptional, IsString } from 'class-validator';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/extension-settings/entities/extension-settings.entity';
import { METHOD_ENTITY_TYPE_ENUM } from 'src/modules/core/methods/entities/method.entity';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

export class StaffManagementGenerateUserCredentialsDto {
  @ApiPropertyOptional({
    type: Number,
    description: 'User ID to generate credentials for',
    example: 1,
  })
  @IsOptional()
  @IsNumber()
  userId?: number;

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

export interface MethodResultResponse {
  success: boolean;
  methodId?: number;
  methodType?: string;
  error?: string;
}

export interface StaffManagementGenerateUserCredentialsResponseDto {
  permission: {
    id: number;
    extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM;
    createdAt: Date;
    ownerId: number;
    validFrom: Date;
    validTo: Date;
  };
  methods: Array<{
    id: number;
    extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM;
    type: METHOD_ENTITY_TYPE_ENUM;
    createdAt: Date;
  }>;
  methodResults: MethodResultResponse[];
}
