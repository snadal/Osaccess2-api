import { GatewaySlot } from 'src/modules/core/gateway-slots/entities/gateway-slot.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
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
