import { Transform } from 'class-transformer';
import {
  IsString,
  IsNotEmpty,
  IsEmail,
  IsDateString,
  IsOptional,
  IsNumber,
} from 'class-validator';
import { ClassTransformerUtils as CTU } from 'src/lib/utils/class-transformer/class-transformer.utils';

export class PostTenantDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  subdomain: string;

  @IsString()
  @IsNotEmpty()
  masterUserEmail: string;

  @IsString()
  @IsNotEmpty()
  masterUserPassword: string;

  @IsNotEmpty()
  @Transform(({ value }) => CTU.transformToNumber(value))
  @IsNumber()
  omnilockId: number;

  @IsString()
  @IsOptional()
  omnilockUsername: string;

  @IsString()
  @IsOptional()
  omnilockPassword: string;

  @IsString()
  @IsOptional()
  companyName: string;

  @IsString()
  @IsNotEmpty()
  contactName: string;

  @IsEmail()
  @IsNotEmpty()
  contactEmail: string;

  @IsString()
  @IsNotEmpty()
  contactPhone: string;

  @IsString()
  @IsNotEmpty()
  country: string;

  @IsString()
  @IsNotEmpty()
  city: string;

  @IsString()
  @IsNotEmpty()
  address: string;

  @IsString()
  @IsNotEmpty()
  zipCode: string;

  @IsString()
  @IsNotEmpty()
  timeZone: string;

  @IsString()
  @IsNotEmpty()
  preferredLanguage: string;

  @IsDateString()
  @IsNotEmpty()
  startDate: Date;

  @IsString()
  @IsNotEmpty()
  comments: string;
}
