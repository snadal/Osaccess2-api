import { GatewaySlot } from 'src/modules/core/gateway-slots/entities/gateway-slot.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity()
export class Gateway {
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

  @OneToOne(() => GatewaySlot, gatewaySlot => gatewaySlot.gateway, {
    nullable: true,
  })
  gatewaySlot: GatewaySlot;

  /* PROPERTIES */

  // OmnilockId.
  @Column({ type: 'bigint', nullable: true })
  externalId: number;

  // Lock factory name.
  @Column({ nullable: true })
  name: string;

  // Associated GatewaySlot name.
  @Column({ nullable: true })
  alias: string;

  @Column({ nullable: true })
  macAddress: string;

  @Column({ nullable: true })
  version: string;
}
