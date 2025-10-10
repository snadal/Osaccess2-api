import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { TIME_ZONE_ENUM } from 'src/lib/constants/time-zones.constant';
import { LANG_ENUM } from 'src/lib/constants/enum.constant';

@Entity()
export class Tenant {
  /* PRIMARY COLUMNS */

  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @Column({ nullable: false, default: true })
  isActive: boolean;

  /* RELATIONS */

  /* PROPERTIES */

  // INITIAL SETUP --------------------

  @Column({ nullable: false, default: false })
  isFullInitialized: boolean;

  // GENERAL --------------------

  @Column({ nullable: true })
  name: string;

  @Column({ unique: true, nullable: false })
  subdomain: string;

  @Column({ nullable: true, default: null })
  timeZone: TIME_ZONE_ENUM;

  // SETTINGS --------------------

  @Column({ nullable: true, default: LANG_ENUM.ENGLISH })
  preferredLanguage: LANG_ENUM;

  // Default value is for 16 sectors, the first sector is the default sector for the card encoder.
  // Used for initialize locks and encode cards. 0111111111111111 is the default value.
  @Column({ nullable: true, default: '0111111111111111' })
  cardEncoderSectors: string;

  @Column({ nullable: true, default: 4 })
  infrastructureCodeDigitsForRoomSpaces: number;

  // LOCAL LOG --------------------

  @Column({ nullable: false, default: true })
  useLocalLogService: boolean;

  // EXTERNAL LOG SERVICE --------------------

  @Column({ nullable: false, default: false })
  useExternalLogService: boolean;

  @Column({ nullable: true })
  externalLogServiceUrl: string;

  // OMNILOCK --------------------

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

  // EXTENSIONS --------------------

  // MANAGEMENT EXTENSIONS

  @Column({ nullable: false, default: true })
  hasStaffManagementExtension: boolean;

  @Column({ nullable: false, default: false })
  hasHotelManagementExtension: boolean;

  @Column({ nullable: false, default: false })
  hasOfficeManagementExtension: boolean;

  // METHODS EXTENSIONS

  @Column({ nullable: false, default: false })
  hasMifareClassicCardMethodExtension: boolean;

  @Column({ nullable: false, default: false })
  hasMifareDesfireCardMethodExtension: boolean;

  @Column({ nullable: false, default: false })
  hasPasscodeMethodExtension: boolean;

  @Column({ nullable: false, default: false })
  hasEkeyMethodExtension: boolean;

  @Column({ nullable: false, default: false })
  hasWalletMethodExtension: boolean;

  // NOTIFICATIONS EXTENSIONS

  @Column({ nullable: false, default: false })
  hasEmailNotificationExtension: boolean;

  @Column({ nullable: false, default: false })
  hasWhatsappNotificationExtension: boolean;

  @Column({ nullable: false, default: false })
  hasSMSNotificationExtension: boolean;

  // PLUGINS EXTENSIONS

  @Column({ nullable: false, default: false })
  hasCustomEmailTemplatesPluginExtension: boolean;

  @Column({ nullable: false, default: false })
  hasCardOSAccessV2PluginExtension: boolean;

  @Column({ nullable: false, default: false })
  hasNetEncoderPluginExtension: boolean;

  // PMS EXTENSIONS

  @Column({ nullable: false, default: false })
  hasMewsPmsIntegrationExtension: boolean;

  @Column({ nullable: false, default: false })
  hasCloudBedsPmsIntegrationExtension: boolean;
}
