import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsOptional, IsString } from 'class-validator';

export class CreateSystemPermissionDto {
  @ApiProperty({
    type: String,
    description: 'Role name (e.g., ROOT, ADMIN)',
  })
  @IsString()
  role: string;

  @ApiPropertyOptional({
    type: Boolean,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  usersList?: boolean;

  @ApiPropertyOptional({
    type: Boolean,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  usersCreate?: boolean;

  @ApiPropertyOptional({
    type: Boolean,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  usersUpdate?: boolean;

  @ApiPropertyOptional({
    type: Boolean,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  usersDelete?: boolean;

  @ApiPropertyOptional({
    type: Boolean,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  floorList?: boolean;

  @ApiPropertyOptional({
    type: Boolean,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  floorCreate?: boolean;

  @ApiPropertyOptional({
    type: Boolean,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  floorUpdate?: boolean;

  @ApiPropertyOptional({
    type: Boolean,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  floorDelete?: boolean;

  @ApiPropertyOptional({
    type: Boolean,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  systemPermissionsList?: boolean;

  @ApiPropertyOptional({
    type: Boolean,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  systemPermissionsCreate?: boolean;

  @ApiPropertyOptional({
    type: Boolean,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  systemPermissionsUpdate?: boolean;

  @ApiPropertyOptional({
    type: Boolean,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  systemPermissionsDelete?: boolean;
}

