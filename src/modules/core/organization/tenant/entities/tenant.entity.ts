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
  MIGRATED_AT = 'migratedAt',
  NAME = 'name',
  SUBDOMAIN = 'subdomain',
  TIME_ZONE = 'timeZone',
  OSACCESS_SERVICE_URL = 'osaccessServiceUrl',
  OSACCESS_WEB_URL = 'osaccessWebUrl',
  OSADMIN_TENANT_ID = 'osadminTenantId',
  OMNILOCK_SERVICE_URL = 'omnilockServiceUrl',
  //OMNILOCK_ID = 'omnilockId', // select: false
  //OMNILOCK_USERNAME = 'omnilockUsername', // select: false
  //OMNILOCK_PASSWORD = 'omnilockPassword', // select: false
  //OMNILOCK_HOTEL_DATA = 'omnilockHotelData', // select: false
  USE_LOCAL_LOG_SERVICE = 'useLocalLogService',
  USE_EXTERNAL_LOG_SERVICE = 'useExternalLogService',
  EXTERNAL_LOG_SERVICE_URL = 'externalLogServiceUrl',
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

  /** When set, tenant originates from OSA1→OSA2 migration (no admin/seed). */
  @Column({ type: 'timestamptz', nullable: true })
  migratedAt: Date | null;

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

  /** OSAdmin tenant PK. Filled when opening the tenant DataSource. Never local `id`. */
  @Column({ type: 'int', nullable: true })
  osadminTenantId: number | null;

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
}
