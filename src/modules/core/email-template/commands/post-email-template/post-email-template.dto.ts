import { IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import {
  CreateDateColumn,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export class PostEmailTemplateDto {
  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @IsString()
  @IsNotEmpty()
  reference: string;

  @IsBoolean()
  @IsOptional()
  isDefault?: boolean = true;

  @IsString()
  @IsNotEmpty()
  name?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsNotEmpty()
  subject?: string;

  @IsString()
  @IsNotEmpty()
  body?: string;

  @IsString()
  @IsNotEmpty()
  version?: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean = true;
}
