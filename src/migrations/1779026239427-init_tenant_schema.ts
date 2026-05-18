import { type MigrationInterface, type QueryRunner } from 'typeorm';

export class InitTenantSchema1779026239427 implements MigrationInterface {
  name = 'InitTenantSchema1779026239427';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "incidence_report" ("id" SERIAL NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "is_active" boolean NOT NULL DEFAULT true, "trace_id" character varying, "message" character varying, CONSTRAINT "PK_f22798ebcb4e0e15629c2490dfa" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "tenant" ("id" SERIAL NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "is_active" boolean NOT NULL DEFAULT true, "is_full_initialized" boolean NOT NULL DEFAULT false, "name" character varying, "subdomain" character varying, "time_zone" character varying, "osaccess_service_url" character varying, "osaccess_web_url" character varying, "omnilock_service_url" character varying, "omnilock_id" integer, "omnilock_username" character varying, "omnilock_password" character varying, "omnilock_hotel_data" character varying, "use_local_log_service" boolean NOT NULL DEFAULT true, "use_external_log_service" boolean NOT NULL DEFAULT false, "external_log_service_url" character varying, "city" character varying, "address" character varying, "zip_code" character varying, "preferred_language" character varying DEFAULT 'EN', "infrastructure_code_digits_for_room_spaces" integer DEFAULT '4', "card_encoder_sectors" character varying DEFAULT '0111111111111111', CONSTRAINT "PK_da8c6efd67bb301e810e56ac139" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "settings" ("id" SERIAL NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "is_active" boolean NOT NULL DEFAULT true, "has_staff_extension" boolean NOT NULL DEFAULT true, "has_hotel_extension" boolean NOT NULL DEFAULT false, "has_office_extension" boolean NOT NULL DEFAULT false, "has_mifare_classic_card_access_credential_extension" boolean NOT NULL DEFAULT false, "has_mifare_desfire_card_access_credential_extension" boolean NOT NULL DEFAULT false, "has_passcode_access_credential_extension" boolean NOT NULL DEFAULT false, "has_ekey_access_credential_extension" boolean NOT NULL DEFAULT false, "has_wallet_access_credential_extension" boolean NOT NULL DEFAULT false, "has_email_notification_extension" boolean NOT NULL DEFAULT false, "has_whatsapp_notification_extension" boolean NOT NULL DEFAULT false, "has_sms_notification_extension" boolean NOT NULL DEFAULT false, "has_custom_email_templates_plugin_extension" boolean NOT NULL DEFAULT false, "has_card_os_access_v2_plugin_extension" boolean NOT NULL DEFAULT false, "has_net_encoder_plugin_extension" boolean NOT NULL DEFAULT false, "has_mews_pms_integration_extension" boolean NOT NULL DEFAULT false, "has_cloud_beds_pms_integration_extension" boolean NOT NULL DEFAULT false, "hotel_check_in_default_reservation_days" integer DEFAULT '2', "hotel_check_in_default_reservation_check_in_time" character varying(16) DEFAULT '8:00', "hotel_check_in_default_reservation_check_out_time" character varying(16) DEFAULT '14:00', "hotel_check_in_show_passcodes_after_generate" boolean DEFAULT true, "hotel_check_in_guest_digits_for_passcode" integer DEFAULT '4', "staff_member_digits_for_passcode" integer DEFAULT '6', "mifare_classic_card_access_credential_show_full_card_uid" boolean DEFAULT false, "mifare_desfire_card_access_credential_show_full_card_uid" boolean DEFAULT false, "ekey_access_credential_movile_app_iosurl" character varying(1024) DEFAULT 'https://itunes.apple.com/us/app/upaccess-key/id1455347026?l=es&ls=1&mt=8', "ekey_access_credential_movile_app_android_url" character varying(1024) DEFAULT 'https://play.google.com/store/apps/details?id=com.omnitecsystems.upaccess-key', "card_os_access_v2_plugin_url" character varying(512) DEFAULT 'http://127.0.0.1:8080', "card_os_access_v2_plugin_is_acr" boolean DEFAULT true, "net_card_encoder_plugin_url" character varying(512) DEFAULT 'http://127.0.0.1:8080', CONSTRAINT "PK_0669fe20e252eb692bf4d344975" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "email_template" ("id" SERIAL NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "is_active" boolean NOT NULL DEFAULT true, "is_default" boolean NOT NULL DEFAULT true, "reference" character varying, "extension" character varying, "action" character varying, "language" character varying, "version" character varying, "subject" character varying, "name" character varying, "body" character varying, "params" character varying, CONSTRAINT "PK_c90815fd4ca9119f19462207710" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "access_provisioning_task" ("id" SERIAL NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "is_active" boolean NOT NULL DEFAULT true, "name" character varying, "queue_name" character varying, "status" character varying, "payload" json, "key_id" integer, CONSTRAINT "PK_45958d1ae003079a169c1e05565" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "lock" ("id" SERIAL NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "is_active" boolean NOT NULL DEFAULT true, "has_success_initialization" boolean NOT NULL DEFAULT false, "data" character varying, "external_id" character varying, "type" character varying, "name" character varying, "alias" character varying, "build_no" integer, "floor_no" integer, "mac_address" character varying, "feature_value" character varying, "special_value" character varying, "auto_lock_time" integer, "firmware_revision" character varying, "has_clockwise_opening" boolean NOT NULL DEFAULT false, "has_card_reader" boolean NOT NULL DEFAULT false, "has_access_keyboard" boolean NOT NULL DEFAULT false, "has_sound" boolean NOT NULL DEFAULT false, "timezone_offset" integer, CONSTRAINT "PK_b47095fc0260d85601062b8ed1d" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "space_group" ("id" SERIAL NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "is_active" boolean NOT NULL DEFAULT true, "name" character varying NOT NULL, CONSTRAINT "PK_fb4974a9cf3240a8e0cb12369dd" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "space_tag" ("id" SERIAL NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "is_active" boolean NOT NULL DEFAULT true, "name" character varying NOT NULL, CONSTRAINT "PK_899b66ee608257cc6aa77a07166" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "space" ("id" SERIAL NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "is_active" boolean NOT NULL DEFAULT true, "type" character varying NOT NULL, "code" integer, "name" character varying, "description" character varying, "external_id" character varying, "is_favorite" boolean NOT NULL DEFAULT false, "can_be_reserved" boolean NOT NULL DEFAULT false, "is_private" boolean NOT NULL DEFAULT false, "floor_id" integer NOT NULL, CONSTRAINT "PK_094f5ec727fe052956a11623640" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "floor" ("id" SERIAL NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "is_active" boolean NOT NULL DEFAULT true, "name" character varying NOT NULL, "description" character varying, "floor_no" SERIAL NOT NULL, "building_id" integer NOT NULL, CONSTRAINT "PK_16a0823530c5b0dd226b8a96ee1" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "access_profile" ("id" SERIAL NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "is_active" boolean NOT NULL DEFAULT true, "extension" character varying, "name" character varying NOT NULL, "description" character varying, "valid_from" TIMESTAMP WITH TIME ZONE, "valid_to" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_190a724cde4235b989e7f11e37f" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "building" ("id" SERIAL NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "is_active" boolean NOT NULL DEFAULT true, "name" character varying NOT NULL, "description" character varying, "build_no" SERIAL NOT NULL, CONSTRAINT "PK_bbfaf6c11f141a22d2ab105ee5f" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."access_policy_type_enum" AS ENUM('INDIVIDUAL', 'ACCESS_PROFILE_BASED')`,
    );
    await queryRunner.query(
      `CREATE TABLE "access_policy" ("id" SERIAL NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "is_active" boolean NOT NULL DEFAULT true, "extension" character varying, "type" "public"."access_policy_type_enum" NOT NULL DEFAULT 'INDIVIDUAL', "code" character varying, "is_reserved" boolean NOT NULL DEFAULT false, "valid_from" TIMESTAMP WITH TIME ZONE, "valid_to" TIMESTAMP WITH TIME ZONE, "confirmed_at" TIMESTAMP WITH TIME ZONE, "check_in_at" TIMESTAMP WITH TIME ZONE, "check_out_at" TIMESTAMP WITH TIME ZONE, "invalidate_conflicting_reservations" boolean NOT NULL DEFAULT false, "created_by_id" integer NOT NULL, "owner_id" integer NOT NULL, CONSTRAINT "PK_d2cb96774eb7651c6a3bdc64633" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "sub_space" ("id" SERIAL NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "is_active" boolean NOT NULL DEFAULT true, "type" character varying NOT NULL, "name" character varying NOT NULL, "description" character varying, "space_id" integer NOT NULL, CONSTRAINT "PK_f024f850b9e69f333ccb333b858" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "lock_slot" ("id" SERIAL NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "is_active" boolean NOT NULL DEFAULT true, "name" character varying NOT NULL, "auto_lock_time" integer DEFAULT '5', "has_sound" boolean NOT NULL DEFAULT false, "has_clockwise_opening" boolean NOT NULL DEFAULT false, "can_guest_skip_privacy_lock" boolean NOT NULL DEFAULT true, "initialization_counter" integer NOT NULL DEFAULT '0', "sub_space_id" integer NOT NULL, "lock_id" integer, CONSTRAINT "REL_6febea0871d8f76aee9a49db35" UNIQUE ("lock_id"), CONSTRAINT "PK_5584a8999e8c306da3869faa986" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "lock_slot_record" ("id" SERIAL NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "external_id" character varying NOT NULL, "server_date" TIMESTAMP WITH TIME ZONE NOT NULL, "lock_date" TIMESTAMP WITH TIME ZONE NOT NULL, "lock_external_id" integer NOT NULL DEFAULT '0', "type" character varying NOT NULL DEFAULT 'Unknown', "is_success" boolean NOT NULL DEFAULT false, "key_type" character varying, "key_value" character varying, "username" character varying, "raw" json NOT NULL, "lock_slot_id" integer, "key_id" integer, "user_id" integer, CONSTRAINT "PK_abe3f154783c7fabdd03b07043d" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "access_key" ("id" SERIAL NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "is_active" boolean NOT NULL DEFAULT true, "extension" character varying, "type" character varying NOT NULL, "valid_from" TIMESTAMP WITH TIME ZONE, "valid_to" TIMESTAMP WITH TIME ZONE, "external_id" character varying, "value" character varying, "attempts" integer NOT NULL DEFAULT '0', "error" character varying, "is_failed" boolean NOT NULL DEFAULT false, "failed_at" TIMESTAMP WITH TIME ZONE, "raw" json, "is_recorded" boolean NOT NULL DEFAULT false, "recorded_at" TIMESTAMP WITH TIME ZONE, "recording_time" integer, "is_invalidated" boolean NOT NULL DEFAULT false, "invalidated_at" TIMESTAMP WITH TIME ZONE, "invalidation_time" integer, "access_credential_id" integer, "lock_slot_id" integer, CONSTRAINT "PK_8bff331b150893bb5833f6e5675" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "access_credential" ("id" SERIAL NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "is_active" boolean NOT NULL DEFAULT true, "extension" character varying, "type" character varying NOT NULL, "valid_from" TIMESTAMP WITH TIME ZONE, "valid_to" TIMESTAMP WITH TIME ZONE, "invalidate_previous_access_credentials" boolean NOT NULL DEFAULT false, "key_result" character varying, "is_success" boolean NOT NULL DEFAULT false, "access_policy_id" integer NOT NULL, "created_by_id" integer NOT NULL, CONSTRAINT "PK_3d565934f8b52d2ba1a2fd79bed" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "access_scheduler" ("id" SERIAL NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "is_active" boolean NOT NULL DEFAULT true, "is_enabled" boolean NOT NULL DEFAULT true, "extension" character varying(32), "name" character varying(255), "time_ranges" jsonb NOT NULL DEFAULT '[]'::jsonb, "restriction" jsonb NOT NULL DEFAULT '{"type":"none","weekDays":[],"month":null,"monthDays":[]}'::jsonb, CONSTRAINT "PK_b2486fb89958641221b65e11b35" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "user" ("id" SERIAL NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "last_activity_at" TIMESTAMP WITH TIME ZONE, "is_active" boolean NOT NULL DEFAULT true, "extension" character varying(32), "name" character varying(255), "email" character varying(255), "password" character varying(255), "phone_number" character varying(64), "api_key" character varying(2048), "omnilock_username" character varying(128), "omnilock_password" character varying(255), "has_os_access_account" boolean NOT NULL DEFAULT false, "has_upkey_account" boolean NOT NULL DEFAULT false, "has_rentandpass_account" boolean NOT NULL DEFAULT false, "role_id" integer, "access_scheduler_id" integer, "access_profile_id" integer, CONSTRAINT "PK_cace4a159ff9f2512dd42373760" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "role" ("id" SERIAL NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "is_active" boolean NOT NULL DEFAULT true, "extension" character varying(32), "name" character varying(255), "staff_member_edit" boolean NOT NULL DEFAULT false, "staff_member_create" boolean NOT NULL DEFAULT false, "staff_member_delete" boolean NOT NULL DEFAULT false, "staff_member_list" boolean NOT NULL DEFAULT false, "access_profile_edit" boolean NOT NULL DEFAULT false, "access_profile_create" boolean NOT NULL DEFAULT false, "access_profile_delete" boolean NOT NULL DEFAULT false, "access_profile_list" boolean NOT NULL DEFAULT false, "hotel_edit" boolean NOT NULL DEFAULT false, "hotel_create" boolean NOT NULL DEFAULT false, "hotel_delete" boolean NOT NULL DEFAULT false, "hotel_list" boolean NOT NULL DEFAULT false, "opening_list" boolean NOT NULL DEFAULT false, CONSTRAINT "PK_b36bcfe02fc8de3c57a8b2391c2" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "http_log" ("id" SERIAL NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "trace_id" character varying, "user_id" integer, "api_key_id" integer, "direction" character varying, "method" character varying, "url" character varying, "status_code" integer, "error_message" text, "query_params" text, "request_body" text, "response_body" text, "ip_address" character varying, "user_agent" character varying, "response_time" integer, CONSTRAINT "PK_c9d6411e1db75eea0e3465d5e62" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "card_reader" ("id" SERIAL NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "is_active" boolean NOT NULL DEFAULT true, "type" character varying, "name" character varying, "alias" character varying, "location" character varying, "description" character varying, "url" character varying, "mac" character varying, "is_acr" boolean NOT NULL DEFAULT false, "is_default" boolean NOT NULL DEFAULT false, CONSTRAINT "PK_6c337a0c3e82381b80617b65718" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "gateway" ("id" SERIAL NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "is_active" boolean NOT NULL DEFAULT true, "external_id" bigint, "name" character varying, "alias" character varying, "location" character varying, "mac_address" character varying, "version" character varying, CONSTRAINT "PK_22c5b7ecdd6313de143815f9991" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "join_space_tag_space" ("space_tag_id" integer NOT NULL, "space_id" integer NOT NULL, CONSTRAINT "PK_c7fe0031df8af632d8000a9bb56" PRIMARY KEY ("space_tag_id", "space_id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_b77a7825488b3151bb0e2d9f7d" ON "join_space_tag_space" ("space_tag_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_14b0b44282af014190f2c74f12" ON "join_space_tag_space" ("space_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "join_space_group_space" ("space_id" integer NOT NULL, "space_group_id" integer NOT NULL, CONSTRAINT "PK_97f8817aad7e89486b1a89fd157" PRIMARY KEY ("space_id", "space_group_id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_af263d30a054f3d2bb2790c5a2" ON "join_space_group_space" ("space_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_c59ac43a3ceb619814490df6f3" ON "join_space_group_space" ("space_group_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "join_access_access_profile_zone" ("access_profile_id" integer NOT NULL, "zone_id" integer NOT NULL, CONSTRAINT "PK_b6f6756db8408c332d6367c4940" PRIMARY KEY ("access_profile_id", "zone_id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_01af1899959daec39f86a8f6e9" ON "join_access_access_profile_zone" ("access_profile_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_4039badc8689dc75e8240368d9" ON "join_access_access_profile_zone" ("zone_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "join_access_access_profile_floor" ("access_profile_id" integer NOT NULL, "floor_id" integer NOT NULL, CONSTRAINT "PK_4815bc4f36769e5825456857f9c" PRIMARY KEY ("access_profile_id", "floor_id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_aa514e3844241a5afd1d94a682" ON "join_access_access_profile_floor" ("access_profile_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_ef0e8f1958ca89dfd03c3087e8" ON "join_access_access_profile_floor" ("floor_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "join_access_access_profile_space" ("access_profile_id" integer NOT NULL, "space_id" integer NOT NULL, CONSTRAINT "PK_c893a617267e16014fc2318db47" PRIMARY KEY ("access_profile_id", "space_id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_4099e7beb73e0f6798c1fc8599" ON "join_access_access_profile_space" ("access_profile_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_e37f95198c17f84a553103512b" ON "join_access_access_profile_space" ("space_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "join_access_access_profile_sub_space" ("access_profile_id" integer NOT NULL, "sub_space_id" integer NOT NULL, CONSTRAINT "PK_9526dad0bf2520297e83f5605fd" PRIMARY KEY ("access_profile_id", "sub_space_id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_53e1a3a3f3d5cafaa4f8bf02b0" ON "join_access_access_profile_sub_space" ("access_profile_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_d9234b45b9b73f55beb3d2671f" ON "join_access_access_profile_sub_space" ("sub_space_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "join_access_policy_zone" ("access_policy_id" integer NOT NULL, "zone_id" integer NOT NULL, CONSTRAINT "PK_e12a61b75d19241808e1b5236a1" PRIMARY KEY ("access_policy_id", "zone_id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_20278bb64028b64ef862f26acb" ON "join_access_policy_zone" ("access_policy_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_be931b9488fedc6f4236e2001a" ON "join_access_policy_zone" ("zone_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "join_access_policy_floor" ("access_policy_id" integer NOT NULL, "floor_id" integer NOT NULL, CONSTRAINT "PK_952ac61c1911ae9edd6e4116266" PRIMARY KEY ("access_policy_id", "floor_id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_8c10bb71f45404ab11fd81b328" ON "join_access_policy_floor" ("access_policy_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_9c013a720b48066e33d4d4b50e" ON "join_access_policy_floor" ("floor_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "join_access_policy_space" ("access_policy_id" integer NOT NULL, "space_id" integer NOT NULL, CONSTRAINT "PK_dd36d59efdbfb944baadab4eb3c" PRIMARY KEY ("access_policy_id", "space_id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_6bffe0cf9133079aea7a6b228c" ON "join_access_policy_space" ("access_policy_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_b0886fc8b78b2a6620f1af9352" ON "join_access_policy_space" ("space_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "join_access_policy_sub_space" ("access_policy_id" integer NOT NULL, "sub_space_id" integer NOT NULL, CONSTRAINT "PK_f943293432070f96a414049e050" PRIMARY KEY ("access_policy_id", "sub_space_id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_e6fdd611a341ca9ff5dff224ed" ON "join_access_policy_sub_space" ("access_policy_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_b6ae053ef1f53894e051f60941" ON "join_access_policy_sub_space" ("sub_space_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "join_access_access_credential_zone" ("access_credential_id" integer NOT NULL, "zone_id" integer NOT NULL, CONSTRAINT "PK_debb5a88a799b3526fb24015abc" PRIMARY KEY ("access_credential_id", "zone_id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_869723383b30d75c9667500eb9" ON "join_access_access_credential_zone" ("access_credential_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_fc90218d6106a7e3c266e6da7b" ON "join_access_access_credential_zone" ("zone_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "join_access_access_credential_floor" ("access_credential_id" integer NOT NULL, "floor_id" integer NOT NULL, CONSTRAINT "PK_df257919fdf0fbef4bbb430b556" PRIMARY KEY ("access_credential_id", "floor_id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_69282f9ab04f66bbbb0e7fe648" ON "join_access_access_credential_floor" ("access_credential_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_eb0cadd818d171c9a3a60a6594" ON "join_access_access_credential_floor" ("floor_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "join_access_access_credential_space" ("access_credential_id" integer NOT NULL, "space_id" integer NOT NULL, CONSTRAINT "PK_4b26b1f53e25b27842911bf8268" PRIMARY KEY ("access_credential_id", "space_id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_0f178a72942dd9a3f87945ed28" ON "join_access_access_credential_space" ("access_credential_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_325bc3ff1835821f146061a6cd" ON "join_access_access_credential_space" ("space_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "join_access_access_credential_sub_space" ("access_credential_id" integer NOT NULL, "sub_space_id" integer NOT NULL, CONSTRAINT "PK_25a7f4db92ae4b3e2de017ef690" PRIMARY KEY ("access_credential_id", "sub_space_id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_9ff60d87be586ecdc483faecdc" ON "join_access_access_credential_sub_space" ("access_credential_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_1f0e676e4aadd76747aaeb3a95" ON "join_access_access_credential_sub_space" ("sub_space_id") `,
    );
    await queryRunner.query(
      `ALTER TABLE "access_provisioning_task" ADD CONSTRAINT "FK_7c734336ad74966daf5a7bd2026" FOREIGN KEY ("key_id") REFERENCES "access_key"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "space" ADD CONSTRAINT "FK_90617af082b017ee7d32c21f26b" FOREIGN KEY ("floor_id") REFERENCES "floor"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "floor" ADD CONSTRAINT "FK_1565850c51d1cc30e896101fa77" FOREIGN KEY ("building_id") REFERENCES "building"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "access_policy" ADD CONSTRAINT "FK_b576ed60d291da500281c4d5da9" FOREIGN KEY ("created_by_id") REFERENCES "user"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "access_policy" ADD CONSTRAINT "FK_483f2138379cea11167c5927324" FOREIGN KEY ("owner_id") REFERENCES "user"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "sub_space" ADD CONSTRAINT "FK_205521238939f83530a38342010" FOREIGN KEY ("space_id") REFERENCES "space"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "lock_slot" ADD CONSTRAINT "FK_d006cd8c1cb1d62b1e77dfc9e29" FOREIGN KEY ("sub_space_id") REFERENCES "sub_space"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "lock_slot" ADD CONSTRAINT "FK_6febea0871d8f76aee9a49db351" FOREIGN KEY ("lock_id") REFERENCES "lock"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "lock_slot_record" ADD CONSTRAINT "FK_d332fc2d9996280e706918d8efa" FOREIGN KEY ("lock_slot_id") REFERENCES "lock_slot"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "lock_slot_record" ADD CONSTRAINT "FK_da506724e0bf3f1004032f31299" FOREIGN KEY ("key_id") REFERENCES "access_key"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "lock_slot_record" ADD CONSTRAINT "FK_903b2cfc89e2fee363018092b76" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "access_key" ADD CONSTRAINT "FK_a064a04a92416581ce1007def89" FOREIGN KEY ("access_credential_id") REFERENCES "access_credential"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "access_key" ADD CONSTRAINT "FK_2367af735816414e8547c2d9007" FOREIGN KEY ("lock_slot_id") REFERENCES "lock_slot"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "access_credential" ADD CONSTRAINT "FK_4f7f97fb111c69bbb8ccdcf918b" FOREIGN KEY ("access_policy_id") REFERENCES "access_policy"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "access_credential" ADD CONSTRAINT "FK_0cc725b34a92722b9ea5819d570" FOREIGN KEY ("created_by_id") REFERENCES "user"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "user" ADD CONSTRAINT "FK_fb2e442d14add3cefbdf33c4561" FOREIGN KEY ("role_id") REFERENCES "role"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "user" ADD CONSTRAINT "FK_c3cf40e9218fcda5b055e2fc969" FOREIGN KEY ("access_scheduler_id") REFERENCES "access_scheduler"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "user" ADD CONSTRAINT "FK_f4517966729c8d7343629963a20" FOREIGN KEY ("access_profile_id") REFERENCES "access_profile"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "http_log" ADD CONSTRAINT "FK_c0affc5b84f708526e19c037c4d" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "join_space_tag_space" ADD CONSTRAINT "FK_b77a7825488b3151bb0e2d9f7dd" FOREIGN KEY ("space_tag_id") REFERENCES "space_tag"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
    await queryRunner.query(
      `ALTER TABLE "join_space_tag_space" ADD CONSTRAINT "FK_14b0b44282af014190f2c74f12d" FOREIGN KEY ("space_id") REFERENCES "space"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "join_space_group_space" ADD CONSTRAINT "FK_af263d30a054f3d2bb2790c5a2b" FOREIGN KEY ("space_id") REFERENCES "space"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
    await queryRunner.query(
      `ALTER TABLE "join_space_group_space" ADD CONSTRAINT "FK_c59ac43a3ceb619814490df6f35" FOREIGN KEY ("space_group_id") REFERENCES "space_group"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "join_access_access_profile_zone" ADD CONSTRAINT "FK_01af1899959daec39f86a8f6e9f" FOREIGN KEY ("access_profile_id") REFERENCES "access_profile"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
    await queryRunner.query(
      `ALTER TABLE "join_access_access_profile_zone" ADD CONSTRAINT "FK_4039badc8689dc75e8240368d97" FOREIGN KEY ("zone_id") REFERENCES "building"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "join_access_access_profile_floor" ADD CONSTRAINT "FK_aa514e3844241a5afd1d94a682f" FOREIGN KEY ("access_profile_id") REFERENCES "access_profile"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
    await queryRunner.query(
      `ALTER TABLE "join_access_access_profile_floor" ADD CONSTRAINT "FK_ef0e8f1958ca89dfd03c3087e86" FOREIGN KEY ("floor_id") REFERENCES "floor"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "join_access_access_profile_space" ADD CONSTRAINT "FK_4099e7beb73e0f6798c1fc85996" FOREIGN KEY ("access_profile_id") REFERENCES "access_profile"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
    await queryRunner.query(
      `ALTER TABLE "join_access_access_profile_space" ADD CONSTRAINT "FK_e37f95198c17f84a553103512bf" FOREIGN KEY ("space_id") REFERENCES "space"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "join_access_access_profile_sub_space" ADD CONSTRAINT "FK_53e1a3a3f3d5cafaa4f8bf02b00" FOREIGN KEY ("access_profile_id") REFERENCES "access_profile"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
    await queryRunner.query(
      `ALTER TABLE "join_access_access_profile_sub_space" ADD CONSTRAINT "FK_d9234b45b9b73f55beb3d2671f2" FOREIGN KEY ("sub_space_id") REFERENCES "sub_space"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "join_access_policy_zone" ADD CONSTRAINT "FK_20278bb64028b64ef862f26acb1" FOREIGN KEY ("access_policy_id") REFERENCES "access_policy"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
    await queryRunner.query(
      `ALTER TABLE "join_access_policy_zone" ADD CONSTRAINT "FK_be931b9488fedc6f4236e2001a8" FOREIGN KEY ("zone_id") REFERENCES "building"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "join_access_policy_floor" ADD CONSTRAINT "FK_8c10bb71f45404ab11fd81b328d" FOREIGN KEY ("access_policy_id") REFERENCES "access_policy"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
    await queryRunner.query(
      `ALTER TABLE "join_access_policy_floor" ADD CONSTRAINT "FK_9c013a720b48066e33d4d4b50e2" FOREIGN KEY ("floor_id") REFERENCES "floor"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "join_access_policy_space" ADD CONSTRAINT "FK_6bffe0cf9133079aea7a6b228cb" FOREIGN KEY ("access_policy_id") REFERENCES "access_policy"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
    await queryRunner.query(
      `ALTER TABLE "join_access_policy_space" ADD CONSTRAINT "FK_b0886fc8b78b2a6620f1af93521" FOREIGN KEY ("space_id") REFERENCES "space"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "join_access_policy_sub_space" ADD CONSTRAINT "FK_e6fdd611a341ca9ff5dff224ed6" FOREIGN KEY ("access_policy_id") REFERENCES "access_policy"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
    await queryRunner.query(
      `ALTER TABLE "join_access_policy_sub_space" ADD CONSTRAINT "FK_b6ae053ef1f53894e051f609411" FOREIGN KEY ("sub_space_id") REFERENCES "sub_space"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "join_access_access_credential_zone" ADD CONSTRAINT "FK_869723383b30d75c9667500eb95" FOREIGN KEY ("access_credential_id") REFERENCES "access_credential"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
    await queryRunner.query(
      `ALTER TABLE "join_access_access_credential_zone" ADD CONSTRAINT "FK_fc90218d6106a7e3c266e6da7bf" FOREIGN KEY ("zone_id") REFERENCES "building"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "join_access_access_credential_floor" ADD CONSTRAINT "FK_69282f9ab04f66bbbb0e7fe648a" FOREIGN KEY ("access_credential_id") REFERENCES "access_credential"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
    await queryRunner.query(
      `ALTER TABLE "join_access_access_credential_floor" ADD CONSTRAINT "FK_eb0cadd818d171c9a3a60a6594a" FOREIGN KEY ("floor_id") REFERENCES "floor"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "join_access_access_credential_space" ADD CONSTRAINT "FK_0f178a72942dd9a3f87945ed283" FOREIGN KEY ("access_credential_id") REFERENCES "access_credential"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
    await queryRunner.query(
      `ALTER TABLE "join_access_access_credential_space" ADD CONSTRAINT "FK_325bc3ff1835821f146061a6cdd" FOREIGN KEY ("space_id") REFERENCES "space"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "join_access_access_credential_sub_space" ADD CONSTRAINT "FK_9ff60d87be586ecdc483faecdce" FOREIGN KEY ("access_credential_id") REFERENCES "access_credential"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
    await queryRunner.query(
      `ALTER TABLE "join_access_access_credential_sub_space" ADD CONSTRAINT "FK_1f0e676e4aadd76747aaeb3a950" FOREIGN KEY ("sub_space_id") REFERENCES "sub_space"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "incidence_report"`);
    await queryRunner.query(`DROP TABLE "tenant"`);
    await queryRunner.query(`DROP TABLE "settings"`);
    await queryRunner.query(`DROP TABLE "email_template"`);
    await queryRunner.query(`DROP TABLE "access_provisioning_task"`);
    await queryRunner.query(`DROP TABLE "lock"`);
    await queryRunner.query(`DROP TABLE "space_group"`);
    await queryRunner.query(`DROP TABLE "space_tag"`);
    await queryRunner.query(`DROP TABLE "space"`);
    await queryRunner.query(`DROP TABLE "floor"`);
    await queryRunner.query(`DROP TABLE "access_profile"`);
    await queryRunner.query(`DROP TABLE "building"`);
    await queryRunner.query(`DROP TYPE "public"."access_policy_type_enum"`);
    await queryRunner.query(`DROP TABLE "access_policy"`);
    await queryRunner.query(`DROP TABLE "sub_space"`);
    await queryRunner.query(`DROP TABLE "lock_slot"`);
    await queryRunner.query(`DROP TABLE "lock_slot_record"`);
    await queryRunner.query(`DROP TABLE "access_key"`);
    await queryRunner.query(`DROP TABLE "access_credential"`);
    await queryRunner.query(`DROP TABLE "access_scheduler"`);
    await queryRunner.query(`DROP TABLE "user"`);
    await queryRunner.query(`DROP TABLE "role"`);
    await queryRunner.query(`DROP TABLE "http_log"`);
    await queryRunner.query(`DROP TABLE "card_reader"`);
    await queryRunner.query(`DROP TABLE "gateway"`);
    await queryRunner.query(`DROP TABLE "join_space_tag_space"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_b77a7825488b3151bb0e2d9f7d"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_14b0b44282af014190f2c74f12"`,
    );
    await queryRunner.query(`DROP TABLE "join_space_group_space"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_af263d30a054f3d2bb2790c5a2"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_c59ac43a3ceb619814490df6f3"`,
    );
    await queryRunner.query(`DROP TABLE "join_access_access_profile_zone"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_01af1899959daec39f86a8f6e9"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_4039badc8689dc75e8240368d9"`,
    );
    await queryRunner.query(`DROP TABLE "join_access_access_profile_floor"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_aa514e3844241a5afd1d94a682"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_ef0e8f1958ca89dfd03c3087e8"`,
    );
    await queryRunner.query(`DROP TABLE "join_access_access_profile_space"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_4099e7beb73e0f6798c1fc8599"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_e37f95198c17f84a553103512b"`,
    );
    await queryRunner.query(
      `DROP TABLE "join_access_access_profile_sub_space"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_53e1a3a3f3d5cafaa4f8bf02b0"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_d9234b45b9b73f55beb3d2671f"`,
    );
    await queryRunner.query(`DROP TABLE "join_access_policy_zone"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_20278bb64028b64ef862f26acb"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_be931b9488fedc6f4236e2001a"`,
    );
    await queryRunner.query(`DROP TABLE "join_access_policy_floor"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_8c10bb71f45404ab11fd81b328"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_9c013a720b48066e33d4d4b50e"`,
    );
    await queryRunner.query(`DROP TABLE "join_access_policy_space"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_6bffe0cf9133079aea7a6b228c"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_b0886fc8b78b2a6620f1af9352"`,
    );
    await queryRunner.query(`DROP TABLE "join_access_policy_sub_space"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_e6fdd611a341ca9ff5dff224ed"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_b6ae053ef1f53894e051f60941"`,
    );
    await queryRunner.query(`DROP TABLE "join_access_access_credential_zone"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_869723383b30d75c9667500eb9"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_fc90218d6106a7e3c266e6da7b"`,
    );
    await queryRunner.query(`DROP TABLE "join_access_access_credential_floor"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_69282f9ab04f66bbbb0e7fe648"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_eb0cadd818d171c9a3a60a6594"`,
    );
    await queryRunner.query(`DROP TABLE "join_access_access_credential_space"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_0f178a72942dd9a3f87945ed28"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_325bc3ff1835821f146061a6cd"`,
    );
    await queryRunner.query(
      `DROP TABLE "join_access_access_credential_sub_space"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_9ff60d87be586ecdc483faecdc"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_1f0e676e4aadd76747aaeb3a95"`,
    );
    await queryRunner.query(
      `ALTER TABLE "access_provisioning_task" DROP CONSTRAINT "FK_7c734336ad74966daf5a7bd2026"`,
    );
    await queryRunner.query(
      `ALTER TABLE "space" DROP CONSTRAINT "FK_90617af082b017ee7d32c21f26b"`,
    );
    await queryRunner.query(
      `ALTER TABLE "floor" DROP CONSTRAINT "FK_1565850c51d1cc30e896101fa77"`,
    );
    await queryRunner.query(
      `ALTER TABLE "access_policy" DROP CONSTRAINT "FK_b576ed60d291da500281c4d5da9"`,
    );
    await queryRunner.query(
      `ALTER TABLE "access_policy" DROP CONSTRAINT "FK_483f2138379cea11167c5927324"`,
    );
    await queryRunner.query(
      `ALTER TABLE "sub_space" DROP CONSTRAINT "FK_205521238939f83530a38342010"`,
    );
    await queryRunner.query(
      `ALTER TABLE "lock_slot" DROP CONSTRAINT "FK_d006cd8c1cb1d62b1e77dfc9e29"`,
    );
    await queryRunner.query(
      `ALTER TABLE "lock_slot" DROP CONSTRAINT "FK_6febea0871d8f76aee9a49db351"`,
    );
    await queryRunner.query(
      `ALTER TABLE "lock_slot_record" DROP CONSTRAINT "FK_d332fc2d9996280e706918d8efa"`,
    );
    await queryRunner.query(
      `ALTER TABLE "lock_slot_record" DROP CONSTRAINT "FK_da506724e0bf3f1004032f31299"`,
    );
    await queryRunner.query(
      `ALTER TABLE "lock_slot_record" DROP CONSTRAINT "FK_903b2cfc89e2fee363018092b76"`,
    );
    await queryRunner.query(
      `ALTER TABLE "access_key" DROP CONSTRAINT "FK_a064a04a92416581ce1007def89"`,
    );
    await queryRunner.query(
      `ALTER TABLE "access_key" DROP CONSTRAINT "FK_2367af735816414e8547c2d9007"`,
    );
    await queryRunner.query(
      `ALTER TABLE "access_credential" DROP CONSTRAINT "FK_4f7f97fb111c69bbb8ccdcf918b"`,
    );
    await queryRunner.query(
      `ALTER TABLE "access_credential" DROP CONSTRAINT "FK_0cc725b34a92722b9ea5819d570"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user" DROP CONSTRAINT "FK_fb2e442d14add3cefbdf33c4561"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user" DROP CONSTRAINT "FK_c3cf40e9218fcda5b055e2fc969"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user" DROP CONSTRAINT "FK_f4517966729c8d7343629963a20"`,
    );
    await queryRunner.query(
      `ALTER TABLE "http_log" DROP CONSTRAINT "FK_c0affc5b84f708526e19c037c4d"`,
    );
    await queryRunner.query(
      `ALTER TABLE "join_space_tag_space" DROP CONSTRAINT "FK_b77a7825488b3151bb0e2d9f7dd"`,
    );
    await queryRunner.query(
      `ALTER TABLE "join_space_tag_space" DROP CONSTRAINT "FK_14b0b44282af014190f2c74f12d"`,
    );
    await queryRunner.query(
      `ALTER TABLE "join_space_group_space" DROP CONSTRAINT "FK_af263d30a054f3d2bb2790c5a2b"`,
    );
    await queryRunner.query(
      `ALTER TABLE "join_space_group_space" DROP CONSTRAINT "FK_c59ac43a3ceb619814490df6f35"`,
    );
    await queryRunner.query(
      `ALTER TABLE "join_access_access_profile_zone" DROP CONSTRAINT "FK_01af1899959daec39f86a8f6e9f"`,
    );
    await queryRunner.query(
      `ALTER TABLE "join_access_access_profile_zone" DROP CONSTRAINT "FK_4039badc8689dc75e8240368d97"`,
    );
    await queryRunner.query(
      `ALTER TABLE "join_access_access_profile_floor" DROP CONSTRAINT "FK_aa514e3844241a5afd1d94a682f"`,
    );
    await queryRunner.query(
      `ALTER TABLE "join_access_access_profile_floor" DROP CONSTRAINT "FK_ef0e8f1958ca89dfd03c3087e86"`,
    );
    await queryRunner.query(
      `ALTER TABLE "join_access_access_profile_space" DROP CONSTRAINT "FK_4099e7beb73e0f6798c1fc85996"`,
    );
    await queryRunner.query(
      `ALTER TABLE "join_access_access_profile_space" DROP CONSTRAINT "FK_e37f95198c17f84a553103512bf"`,
    );
    await queryRunner.query(
      `ALTER TABLE "join_access_access_profile_sub_space" DROP CONSTRAINT "FK_53e1a3a3f3d5cafaa4f8bf02b00"`,
    );
    await queryRunner.query(
      `ALTER TABLE "join_access_access_profile_sub_space" DROP CONSTRAINT "FK_d9234b45b9b73f55beb3d2671f2"`,
    );
    await queryRunner.query(
      `ALTER TABLE "join_access_policy_zone" DROP CONSTRAINT "FK_20278bb64028b64ef862f26acb1"`,
    );
    await queryRunner.query(
      `ALTER TABLE "join_access_policy_zone" DROP CONSTRAINT "FK_be931b9488fedc6f4236e2001a8"`,
    );
    await queryRunner.query(
      `ALTER TABLE "join_access_policy_floor" DROP CONSTRAINT "FK_8c10bb71f45404ab11fd81b328d"`,
    );
    await queryRunner.query(
      `ALTER TABLE "join_access_policy_floor" DROP CONSTRAINT "FK_9c013a720b48066e33d4d4b50e2"`,
    );
    await queryRunner.query(
      `ALTER TABLE "join_access_policy_space" DROP CONSTRAINT "FK_6bffe0cf9133079aea7a6b228cb"`,
    );
    await queryRunner.query(
      `ALTER TABLE "join_access_policy_space" DROP CONSTRAINT "FK_b0886fc8b78b2a6620f1af93521"`,
    );
    await queryRunner.query(
      `ALTER TABLE "join_access_policy_sub_space" DROP CONSTRAINT "FK_e6fdd611a341ca9ff5dff224ed6"`,
    );
    await queryRunner.query(
      `ALTER TABLE "join_access_policy_sub_space" DROP CONSTRAINT "FK_b6ae053ef1f53894e051f609411"`,
    );
    await queryRunner.query(
      `ALTER TABLE "join_access_access_credential_zone" DROP CONSTRAINT "FK_869723383b30d75c9667500eb95"`,
    );
    await queryRunner.query(
      `ALTER TABLE "join_access_access_credential_zone" DROP CONSTRAINT "FK_fc90218d6106a7e3c266e6da7bf"`,
    );
    await queryRunner.query(
      `ALTER TABLE "join_access_access_credential_floor" DROP CONSTRAINT "FK_69282f9ab04f66bbbb0e7fe648a"`,
    );
    await queryRunner.query(
      `ALTER TABLE "join_access_access_credential_floor" DROP CONSTRAINT "FK_eb0cadd818d171c9a3a60a6594a"`,
    );
    await queryRunner.query(
      `ALTER TABLE "join_access_access_credential_space" DROP CONSTRAINT "FK_0f178a72942dd9a3f87945ed283"`,
    );
    await queryRunner.query(
      `ALTER TABLE "join_access_access_credential_space" DROP CONSTRAINT "FK_325bc3ff1835821f146061a6cdd"`,
    );
    await queryRunner.query(
      `ALTER TABLE "join_access_access_credential_sub_space" DROP CONSTRAINT "FK_9ff60d87be586ecdc483faecdce"`,
    );
    await queryRunner.query(
      `ALTER TABLE "join_access_access_credential_sub_space" DROP CONSTRAINT "FK_1f0e676e4aadd76747aaeb3a950"`,
    );
  }
}
