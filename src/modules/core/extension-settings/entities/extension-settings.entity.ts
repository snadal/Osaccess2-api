import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity()
export class ExtensionSettings {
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

  // MANAGEMENT EXTENSION SETTINGS --------------------

  // HOTEL SETTINGS

  @Column({ nullable: true, default: 2 })
  hotelManagementCheckInDefaultReservationDays: number;

  @Column({ nullable: true, default: '8:00' })
  hotelManagementCheckInDefaultReservationCheckInTime: string;

  @Column({ nullable: true, default: '14:00' })
  hotelManagementCheckInDefaultReservationCheckOutTime: string;

  @Column({ nullable: true, default: true })
  hotelManagementCheckInShowPasscodesAfterGenerate: boolean;

  @Column({ nullable: true, default: 4 })
  hotelManagementCheckInGuestDigitsForPasscode: number;

  // STAFF SETTINGS

  @Column({ nullable: true, default: 6 })
  staffManagementMemberDigitsForPasscode: number;

  // METHODS EXTENSION SETTINGS --------------------

  // MIFARE CLASSIC CARD SETTINGS

  @Column({ nullable: true, default: false })
  mifareClassicCardMethodShowFullCardUid: boolean;

  // MIFARE DESFIRE CARD SETTINGS

  @Column({ nullable: true, default: false })
  mifareDesfireCardMethodShowFullCardUid: boolean;

  // PASSCODE SETTINGS

  // EKEY SETTINGS

  @Column({
    nullable: true,
    default:
      'https://itunes.apple.com/us/app/upkey/id1455347026?l=es&ls=1&mt=8',
  })
  ekeyMethodMovileAppIOSURL: string;

  @Column({
    nullable: true,
    default:
      'https://play.google.com/store/apps/details?id=com.omnitecsystems.upkey',
  })
  ekeyMethodMovileAppAndroidURL: string;

  // NOTIFICATIONS EXTENSION SETTINGS --------------------

  // PLUGINS EXTENSION SETTINGS --------------------

  // CARDOSACCESS SETTINGS

  @Column({ nullable: true, default: 'http://127.0.0.1:8080' })
  cardOSAccessV2PluginURL: string;

  @Column({ nullable: true, default: true })
  cardOSAccessV2PluginIsACR: boolean;

  // NET CARD ENCODER SETTINGS

  @Column({ nullable: true, default: 'http://127.0.0.1:8080' })
  netCardEncoderPluginURL: string;

  // PMS EXTENSION SETTINGS --------------------
}
