import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional } from 'class-validator';
import { CreateUserDto } from 'src/modules/core/users/use-cases/create-user/create-user.dto';

// DTO específico de la extensión para crear usuarios de hotel.
export class HotelManagementCreateUserDto extends CreateUserDto {
  @ApiPropertyOptional({
    description:
      'Optional profileId to assign to the hotel user (for infrastructure permissions).',
    type: Number,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  profileId?: number;
}
