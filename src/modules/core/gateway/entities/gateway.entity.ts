import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  OneToMany,
} from 'typeorm';
import { GatewaySlot } from '../../gateway-slot/entities/gateway-slot.entity';

@Entity()
export class Gateway {
  /* PRIMARY COLUMNS */

  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @Column({ default: true })
  isActive: boolean;

  /* RELATIONS */

  @OneToOne(() => GatewaySlot, gatewaySlot => gatewaySlot.gateway, {
    nullable: true,
  })
  gatewaySlot: GatewaySlot;

  /* PROPERTIES */

  // OmnilockId.
  @Column({ type: 'bigint' })
  externalId: number;

  // Lock factory name.
  @Column({ nullable: true })
  name: string;

  // Associated GatewaySlot name.
  @Column({ nullable: false })
  alias: string;

  @Column({ nullable: false })
  macAddress: string;

  @Column({ nullable: false })
  version: string;

  // --
  @OneToMany(() => GatewaySlot, slot => slot.gateway)
  gatewaySlots: GatewaySlot[];
}
