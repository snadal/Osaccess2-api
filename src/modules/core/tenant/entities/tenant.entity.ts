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

  @Column({ nullable: true })
  masterUserEmail: string;

  @Column({ nullable: true })
  masterUserPassword: string;

  // LOCAL LOG

  @Column({ nullable: true, default: true })
  useLocalLogService: boolean;

  // ELK LOG SERVICE

  @Column({ nullable: true, default: false })
  useExternalLogService: boolean;

  @Column({ nullable: true })
  externalLogServiceUrl: string;

  // OMNILOCK

  @Column({ nullable: true })
  omnilockId: number;

  @Column({ nullable: true })
  omnilockUsername: string;

  @Column({ nullable: true })
  omnilockPassword: string;

  @Column({ nullable: true })
  omnilockHotelData: string;

  @Column({ nullable: true, default: 'Europe/Madrid' })
  timeZone: string;

  // CARDOSACCESS - Migrate to Extension Config.

  @Column({ nullable: true, default: 'http://127.0.0.1:8080' })
  cardOSAccessURL: string;

  @Column({ nullable: true, default: true })
  isCardOSAccessACR: boolean;

  // EXTENSIONS

  @Column({ nullable: true, default: true })
  hasStaffExtension: boolean;

  @Column({ nullable: true, default: false })
  hasHotelExtension: boolean;

  @Column({ nullable: true, default: false })
  hasOfficeExtension: boolean;

  @Column({ nullable: true, default: false })
  hasMifareClassicCardExtension: boolean;

  @Column({ nullable: true, default: false })
  hasMifareDesfireCardExtension: boolean;

  @Column({ nullable: true, default: false })
  hasPasscodeExtension: boolean;

  @Column({ nullable: true, default: false })
  hasEkeyExtension: boolean;

  @Column({ nullable: true, default: false })
  hasWalletExtension: boolean;

  // SETTINGS

  @Column({ nullable: true, default: 'en' })
  preferredLanguage: string;

  @Column({
    nullable: true,
    default:
      'https://itunes.apple.com/us/app/upkey/id1455347026?l=es&ls=1&mt=8',
  })
  movileAppIOSURL: string;

  @Column({
    nullable: true,
    default:
      'https://play.google.com/store/apps/details?id=com.omnitecsystems.upkey',
  })
  movileAppAndroidURL: string;

  // Hotel Settings - Migrate to Extension Config.

  @Column({ nullable: true, default: 2 })
  defaultReservationDays: number;

  @Column({ nullable: true, default: '8:00' })
  defaultReservationCheckInTime: string;

  @Column({ nullable: true, default: '14:00' })
  defaultReservationCheckOutTime: string;
  
  @Column({ nullable: true, default: 4 })
  hotelGuestDigitsForPasscode: number;
      
  @Column({ nullable: true, default: 4 })
  hotelDigitsForRoomCode: number;

  @Column({ nullable: true, default: 6 })
  hotelStaffDigitsForPasscode: number;
  
  @Column({ nullable: true, default: true })
  showPasscodesAfterGenerate: boolean;

  @Column({ nullable: true, default: false })
  showFullCardUid: boolean;

  @Column({ nullable: true, default: null })
  apiKey: string;
}
