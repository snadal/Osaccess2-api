import { type Settings } from '../entities/settings.entity';

/**
 * Single source of truth for operational settings defaults.
 * Applied on read in `GetSettingsUseCase` (session, internal use cases, PUT response).
 * Migrations and the TypeORM entity mirror these values for persistence.
 */
export const SETTINGS_DEFAULTS = {
  infrastructureCodeDigitsForRoomSpaces: 4,
  cardEncoderSectors: '0111111111111111',
} as const;

/** Defaults persisted when seeding a new tenant settings row. */
export const TENANT_SEED_SETTINGS_DEFAULTS = {
  hasStaffExtension: true,
  hasStaffSchedulersExtension: false,
  hasHotelExtension: true,
  hasEmailNotificationExtension: true,
  hasKeycardOfflineAccessCredentialExtension: true,
  ...SETTINGS_DEFAULTS,
} as const;

/** Normalizes nullable DB values to operational defaults. */
export function applySettingsDefaults(settings: Settings): Settings {
  const cardEncoderSectors = settings.cardEncoderSectors?.trim()
    ? settings.cardEncoderSectors
    : SETTINGS_DEFAULTS.cardEncoderSectors;

  return {
    ...settings,
    infrastructureCodeDigitsForRoomSpaces:
      settings.infrastructureCodeDigitsForRoomSpaces ??
      SETTINGS_DEFAULTS.infrastructureCodeDigitsForRoomSpaces,
    cardEncoderSectors,
  };
}
