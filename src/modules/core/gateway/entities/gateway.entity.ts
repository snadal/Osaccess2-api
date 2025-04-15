import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  OneToMany,
} from 'typeorm';
import { IsEnum } from 'class-validator';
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

  /* RELATIONS */

  @OneToOne(() => GatewaySlot, gatewaySlot => gatewaySlot.gateway, {
    nullable: false,
  })
  gatewaySlot: GatewaySlot;

  /* PROPERTIES */

  @Column({ nullable: false, default: 'active' })
  @IsEnum(['active', 'inactive'])
  status: string;

  @Column({ nullable: false })
  externalId: number;

  @Column({ nullable: true })
  name: string;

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
