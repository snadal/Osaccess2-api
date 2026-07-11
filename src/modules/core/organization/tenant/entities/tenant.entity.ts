import { TIME_ZONE_ENUM } from 'src/lib/constants/time-zones.constant';
import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum TENANT_ENTITY_LANG_ENUM {
  ENGLISH = 'EN',
  SPANISH = 'ES',
  ITALIAN = 'IT',
  FRENCH = 'FR',
  GERMAN = 'DE',
}

export enum TENANT_ENTITY_FIELDS_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  DELETED_AT = 'deletedAt',
  IS_ACTIVE = 'isActive',
  IS_FULL_INITIALIZED = 'isFullInitialized',
  NAME = 'name',
  SUBDOMAIN = 'subdomain',
  TIME_ZONE = 'timeZone',
  OSACCESS_SERVICE_URL = 'osaccessServiceUrl',
  OSACCESS_WEB_URL = 'osaccessWebUrl',
  OMNILOCK_SERVICE_URL = 'omnilockServiceUrl',
  //OMNILOCK_ID = 'omnilockId', // select: false
  //OMNILOCK_USERNAME = 'omnilockUsername', // select: false
  //OMNILOCK_PASSWORD = 'omnilockPassword', // select: false
  //OMNILOCK_HOTEL_DATA = 'omnilockHotelData', // select: false
  USE_LOCAL_LOG_SERVICE = 'useLocalLogService',
  USE_EXTERNAL_LOG_SERVICE = 'useExternalLogService',
  EXTERNAL_LOG_SERVICE_URL = 'externalLogServiceUrl',
  USE_QUEUES = 'useQueues',
  PREFERRED_LANGUAGE = 'preferredLanguage',
  INFRASTRUCTURE_CODE_DIGITS_FOR_ROOM_SPACES = 'infrastructureCodeDigitsForRoomSpaces',
  CARD_ENCODER_SECTORS = 'cardEncoderSectors',
}

@Entity()
export class Tenant {
  /* PRIMARY COLUMNS */

  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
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

  @Column({ nullable: true })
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

  // When true, MOBILE_KEY / PIN_CODE_ONLINE / KEYCARD_ONLINE provisioning is enqueued
  // (AccessProvisioningTask) instead of calling Omnilock synchronously.
  @Column({ nullable: false, default: false })
  useQueues: boolean;

  // TENANT FORM FIELDS

  /*
  
  @Column({ nullable: true })
  statementEmail: string;

  @Column({ nullable: true })
  statementPhone: string;
*/
  @Column({ nullable: true })
  city: string;

  @Column({ nullable: true })
  address: string;

  @Column({ nullable: true })
  zipCode: string;

  // SETTINGS - OPTIONAL
  @Column({ nullable: true, default: TENANT_ENTITY_LANG_ENUM.ENGLISH })
  preferredLanguage: TENANT_ENTITY_LANG_ENUM;

  @Column({ nullable: true, default: 4 })
  infrastructureCodeDigitsForRoomSpaces: number;

  // Default value is for 16 sectors, the first sector is the default sector for the card encoder.
  // Used for initialize locks and encode cards. 0111111111111111 is the default value.
  @Column({ nullable: true, default: '0111111111111111' })
  cardEncoderSectors: string;
}
