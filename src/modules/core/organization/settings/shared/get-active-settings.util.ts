import { NotFoundException } from '@nestjs/common';
import { type Settings } from 'src/modules/core/organization/settings/entities/settings.entity';
import { type GetSettingsUseCase } from 'src/modules/core/organization/settings/use-cases/get-settings/get-settings.use-case';

/**
 * Loads the active settings singleton. Returns null when missing or on read errors.
 */
export async function getActiveSettings(
  getSettingsUseCase: GetSettingsUseCase,
): Promise<Settings | null> {
  try {
    return (await getSettingsUseCase.execute({})).data ?? null;
  } catch (error) {
    if (error instanceof NotFoundException) {
      return null;
    }
    return null;
  }
}
