import { LANG_ENUM } from 'src/lib/constants/entity-enum.constant';
import { TIME_ZONE_ENUM } from 'src/lib/constants/time-zones.constant';
import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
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

  @Column({ nullable: true })
  deletedAt: Date;

  @Column({ nullable: false, default: true })
  isActive: boolean;

  /* RELATIONS */

  /* PROPERTIES */

  // INITIAL SETUP - SEED

  @Column({ nullable: false, default: false })
  isFullInitialized: boolean;

  // MAIN PROPERTIES

  @Column({ nullable: true })
  name: string;

  @Column({ unique: true, nullable: false })
  subdomain: string;

  @Column({ nullable: true, default: null })
  timeZone: TIME_ZONE_ENUM;

  // OSACCESS

  @Column({ nullable: true })
  osaccessServiceUrl: string;

  @Column({ nullable: true })
  osaccessWebUrl: string;

  // OMNILOCK

  @Column({ nullable: true })
  omnilockServiceUrl: string;

  @Column({ nullable: true, select: false })
  omnilockId: number;

  @Column({ nullable: true, select: false })
  omnilockUsername: string;

  @Column({ nullable: true, select: false })
  omnilockPassword: string;

  @Column({ nullable: true, select: false })
  omnilockHotelData: string;

  // LOG SERVICE - OPTIONAL

  @Column({ nullable: false, default: true })
  useLocalLogService: boolean;

  @Column({ nullable: false, default: false })
  useExternalLogService: boolean;

  @Column({ nullable: true })
  externalLogServiceUrl: string;

  // SETTINGS - OPTIONAL

  @Column({ nullable: true, default: LANG_ENUM.ENGLISH })
  preferredLanguage: LANG_ENUM;

  @Column({ nullable: true, default: 4 })
  infrastructureCodeDigitsForRoomSpaces: number;

  // Default value is for 16 sectors, the first sector is the default sector for the card encoder.
  // Used for initialize locks and encode cards. 0111111111111111 is the default value.
  @Column({ nullable: true, default: '0111111111111111' })
  cardEncoderSectors: string;
}
