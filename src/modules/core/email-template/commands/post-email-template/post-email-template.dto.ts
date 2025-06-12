import { IsBoolean, IsOptional, IsString } from 'class-validator';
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

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @IsString()
  reference: string;

  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;

  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsString()
  subject: string;

  @IsString()
  body: string;

  @IsString()
  version: string;
}
