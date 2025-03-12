import { IsEnum } from 'class-validator';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity()
export class Tenant {
  /* PRIMARY COLUMNS */

  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  /* RELATIONS */

  /* PROPERTIES */

  @Column({ nullable: false, default: 'pending' })
  @IsEnum(['pending', 'approved', 'active', 'inactive'])
  status: string;

  @Column({ nullable: false })
  name: string;

  @Column({ unique: true, nullable: false })
  subdomain: string;

  @Column({ nullable: false })
  masterUserEmail: string;

  @Column({ nullable: false })
  masterUserPassword: string;

  @Column({ nullable: true })
  omnilockId: number;

  @Column({ nullable: true })
  omnilockUsername: string;

  @Column({ nullable: true })
  omnilockPassword: string;

  @Column({ nullable: false })
  companyName: string;

  @Column({ nullable: false })
  contactName: string;

  @Column({ nullable: false })
  contactEmail: string;

  @Column({ nullable: false })
  contactPhone: string;

  @Column({ nullable: false })
  country: string;

  @Column({ nullable: false })
  city: string;

  @Column({ nullable: false })
  address: string;

  @Column({ nullable: false })
  zipCode: string;

  @Column({ nullable: false })
  timeZone: string;

  @Column({ nullable: false })
  preferredLanguage: string;
}
