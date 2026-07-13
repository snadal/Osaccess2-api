import type { UpdateSettingsDto } from '../use-cases/update-settings/update-settings.dto';

/**
 * Marketplace on/off flags on the settings singleton.
 * Only Root may change these via PUT /settings; Admin may update operational config only.
 */
export const MARKETPLACE_EXTENSION_FLAG_KEYS = [
  'hasStaffExtension',
  'hasStaffSchedulersExtension',
  'hasHotelExtension',
  'hasOfficeExtension',
  'hasMobileKeyAccessCredentialExtension',
  'hasPinCodeOnlineAccessCredentialExtension',
  'hasPinCodeOfflineAccessCredentialExtension',
  'hasKeycardOfflineAccessCredentialExtension',
  'hasKeycardOnlineAccessCredentialExtension',
  'hasEmailNotificationExtension',
  'hasWhatsappNotificationExtension',
  'hasSMSNotificationExtension',
  'hasCustomEmailTemplatesPluginExtension',
  'hasCardOSAccessV2PluginExtension',
  'hasNetEncoderPluginExtension',
  'hasMewsPmsIntegrationExtension',
  'hasCloudBedsPmsIntegrationExtension',
] as const;

export type MarketplaceExtensionFlagKey =
  (typeof MARKETPLACE_EXTENSION_FLAG_KEYS)[number];

/** Removes marketplace install flags from a settings update payload. */
export function stripMarketplaceExtensionFlags<
  T extends Partial<UpdateSettingsDto>,
>(updateData: T): T {
  for (const key of MARKETPLACE_EXTENSION_FLAG_KEYS) {
    delete updateData[key];
  }

  return updateData;
}

export function hasMarketplaceExtensionFlagUpdates(
  updateData: Partial<UpdateSettingsDto>,
): boolean {
  return MARKETPLACE_EXTENSION_FLAG_KEYS.some(
    key => updateData[key] !== undefined,
  );
}
