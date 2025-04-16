import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  JoinColumn,
} from 'typeorm';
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

  @Column({ default: true })
  isActive: boolean;

  /* RELATIONS */

  @OneToOne(() => Gateway, gateway => gateway.gatewaySlot, {
    nullable: false,
  })
  @JoinColumn()
  gateway: Gateway;

  /* PROPERTIES */

  @Column()
  name: string;

  @Column({ nullable: true })
  description: string;
}
