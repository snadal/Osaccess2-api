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

  @Column({ default: true })
  isActive: boolean;

  /* RELATIONS */

  /* PROPERTIES */

  @Column({ nullable: true })
  name: string;

  @Column({ unique: true, nullable: false })
  subdomain: string;

  @Column({ nullable: true, select: false })
  masterUserEmail: string;

  @Column({ nullable: true, select: false })
  masterUserPassword: string;

  @Column({ nullable: true, default: null, select: false })
  apiKey: string;

  @Column({ nullable: true, default: 'Europe/Madrid' })
  timeZone: string;

  // LOCAL LOG --------------------

  @Column({ nullable: true, default: true })
  useLocalLogService: boolean;

  // EXTERNAL LOG SERVICE --------------------

  @Column({ nullable: true, default: false })
  useExternalLogService: boolean;

  @Column({ nullable: true })
  externalLogServiceUrl: string;

  // OMNILOCK --------------------

  @Column({ nullable: true, select: false })
  omnilockId: number;

  @Column({ nullable: true, select: false })
  omnilockUsername: string;

  @Column({ nullable: true, select: false })
  omnilockPassword: string;

  @Column({ nullable: true, select: false })
  omnilockHotelData: string;

  // SETTINGS --------------------

  @Column({ nullable: true, default: 'en' })
  preferredLanguage: string;

  @Column({ nullable: true, default: 4 })
  infrastructureCodeDigitsForRoomSpaces: number;

  // EXTENSIONS --------------------

  // MANAGEMENT EXTENSIONS

  @Column({ default: true })
  hasStaffManagementExtension: boolean;

  @Column({ default: false })
  hasHotelManagementExtension: boolean;

  @Column({ default: false })
  hasOfficeManagementExtension: boolean;

  // METHODS EXTENSIONS

  @Column({ default: false })
  hasMifareClassicCardMethodExtension: boolean;

  @Column({ default: false })
  hasMifareDesfireCardMethodExtension: boolean;

  @Column({ default: false })
  hasPasscodeMethodExtension: boolean;

  @Column({ default: false })
  hasEkeyMethodExtension: boolean;

  @Column({ default: false })
  hasWalletMethodExtension: boolean;

  // NOTIFICATIONS EXTENSIONS

  @Column({ default: false })
  hasEmailNotificationExtension: boolean;

  @Column({ default: false })
  hasWhatsappNotificationExtension: boolean;

  @Column({ default: false })
  hasSMSNotificationExtension: boolean;

  // PLUGINS EXTENSIONS

  @Column({ default: false })
  hasCustomEmailTemplatesPluginExtension: boolean;

  @Column({ default: false })
  hasCardOSAccessV2PluginExtension: boolean;

  @Column({ default: false })
  hasNetEncoderPluginExtension: boolean;

  // PMS EXTENSIONS

  @Column({ default: false })
  hasMewsPmsIntegrationExtension: boolean;

  @Column({ default: false })
  hasCloudBedsPmsIntegrationExtension: boolean;
}
