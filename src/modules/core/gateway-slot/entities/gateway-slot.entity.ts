import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { IsEnum } from 'class-validator';
import { Gateway } from '../../gateway/entities/gateway.entity';

@Entity()
export class GatewaySlot {
  /* PRIMARY COLUMNS */

  @PrimaryGeneratedColumn()
  id: string;

  @CreateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  /* RELATIONS */

  @OneToOne(() => Gateway, gateway => gateway.gatewaySlot, {
    nullable: false,
  })
  @JoinColumn()
  gateway: Gateway;

  /* PROPERTIES */

  @Column({ nullable: false, default: 'active' })
  @IsEnum(['active', 'inactive'])
  status: string;

  @Column({ nullable: false })
  name: string;

  @Column({ nullable: true })
  description: string;
}
