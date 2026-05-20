import { LANG_ENUM } from 'src/lib/constants/entity-enum.constant';
import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

/*
  In future can download the email template from the server and store it in the database.
  Calling PUT /email-templates/{id}/{version} will update the email template in the database.
  GET /email-templates/origin or GET /email-templates/{id}/origin from OSAdmin.

  In Front, the language is selected within the template.
*/

// EMAIL TEMPALTE ENTITY
export enum EMAIL_TEMPLATE_EXTENSION_ENUM {
  SYSTEM = 'SYSTEM',
  STAFF = 'STAFF',
  HOTEL = 'HOTEL',
}

export enum EMAIL_TEMPLATE_ACTION_ENUM {
  SEND_PIN_CODES = 'SEND_PIN_CODES',
  SEND_MOBILE_ACCESS_KEYS = 'SEND_MOBILE_ACCESS_KEYS',
  SEND_PROVISIONAL_LOGIN_CREDENTIALS = 'SEND_PROVISIONAL_LOGIN_CREDENTIALS',
}

export enum EMAIL_TEMPLATE_ENTITY_FIELDS_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  DELETED_AT = 'deletedAt',
  IS_ACTIVE = 'isActive',
  IS_CUSTOM = 'isCustom',
  REFERENCE = 'reference',
  CATEGORY = 'category',
  USER_TYPE = 'userType',
  LANGUAGE = 'language',
  NAME = 'name',
  DESCRIPTION = 'description',
  SUBJECT = 'subject',
  BODY = 'body',
  VERSION = 'version',
  IS_DEFAULT = 'isDefault',
}

export enum EMAIL_TEMPLATE_ENTITY_INCLUDE_ENUM {}

@Entity()
export class EmailTemplate {
  /* PRIMARY COLUMNS */

  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  deletedAt: Date;

  @Column({ default: true })
  isActive: boolean;

  // @Column({ default: true })
  // tebody: string;

  /* RELATIONS */

  /* PROPERTIES */

  @Column({ default: true })
  isDefault: boolean; // true if it comes from osadmin

  //======================================================

  @Column({ nullable: true })
  reference: string; // ID unico

  @Column({ nullable: true })
  extension: EMAIL_TEMPLATE_EXTENSION_ENUM; // Extension : Staff - Hotel Guess

  @Column({ nullable: true })
  action: EMAIL_TEMPLATE_ACTION_ENUM; // Proposito: EaccessKey - Passcode

  @Column({ nullable: true })
  language: LANG_ENUM;

  @Column({ nullable: true })
  version: string;

  @Column({ nullable: true })
  subject: string;

  @Column({ nullable: true })
  name: string;

  @Column({ nullable: true })
  body: string;

  @Column({ nullable: true })
  params: string;
}
