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

  @Column({ nullable: false })
  name: string;

  @Column({ unique: true, nullable: false })
  subdomain: string;

  @Column({ nullable: false })
  masterUserEmail: string;

  @Column({ nullable: false })
  masterUserPassword: string;

  @Column({ nullable: true })
  companyName: string;

  @Column({ nullable: true })
  contactName: string;

  @Column({ nullable: true })
  contactEmail: string;

  @Column({ nullable: true })
  contactPhone: string;

  @Column({ nullable: true })
  country: string;

  @Column({ nullable: true })
  city: string;

  @Column({ nullable: true })
  address: string;

  @Column({ nullable: true })
  zipCode: string;

  // EXTENSIONS

  @Column({ nullable: true, default: true })
  hasStaffExtension: boolean;

  @Column({ nullable: true, default: false })
  hasHotelExtension: boolean;

  @Column({ nullable: true, default: false })
  hasOfficeExtension: boolean;

  @Column({ nullable: true, default: true })
  hasMifareClassicCardExtension: boolean;

  @Column({ nullable: true, default: false })
  hasMifareDesfireCardExtension: boolean;

  @Column({ nullable: true, default: false })
  hasEkeyExtension: boolean;

  @Column({ nullable: true, default: false })
  hasPasscodeExtension: boolean;

  // SETTINGS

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

  @Column({ nullable: true, default: 7 })
  defaultReservationDays: number;

  @Column({ nullable: true, default: '8:00' })
  defaultReservationCheckInTime: string;

  @Column({ nullable: true, default: '14:00' })
  defaultReservationCheckOutTime: string;

  @Column({ nullable: true, default: 'http://localhost:8080' })
  cardOSAccessURL: string;

  @Column({ nullable: true, default: 4 })
  digitsForRoomCode: number;

  @Column({ nullable: true, default: 6 })
  staffDigitsForPasscode: number;

  @Column({ nullable: true, default: 4 })
  guestDigitsForPasscode: number;

  @Column({ nullable: true, default: true })
  showPasscodesAfterGenerate: boolean;

  @Column({ nullable: true, default: false })
  showFullCardUid: boolean;
  
  @Column({ nullable: false })
  apiKey: string;
}
