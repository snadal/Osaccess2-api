import { Gateway } from 'src/modules/core/gateways/entities/gateway.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity()
export class GatewaySlot {
  /* PRIMARY COLUMNS */

  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @Column({ nullable: true })
  deletedAt: Date;

  @Column({ default: true })
  isActive: boolean;

  /* RELATIONS */

  @OneToOne(() => Gateway, gateway => gateway.gatewaySlot, {
    nullable: true,
  })
  @JoinColumn()
  gateway: Gateway;

  /* PROPERTIES */

  @Column()
  name: string;

  @Column({ nullable: true })
  description: string;
}
