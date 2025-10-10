import { Injectable } from '@nestjs/common';
import { PutExtensionSettingsUseCase } from 'src/modules/core/extension-settings/commands/put-extension-settings/put-extension-settings.use-case';

/**
 * This use case is used to delete an existing extension settings.
 * Performs a soft delete by marking the extension settings as inactive.
 * Internally uses PutExtensionSettingsUseCase for the update.
 */
@Injectable()
export class DeleteExtensionSettingsUseCase {
  constructor(
    private readonly putExtensionSettingsUseCase: PutExtensionSettingsUseCase,
  ) {}

  async execute(id: number): Promise<{ message: string }> {
    // Use PutExtensionSettingsUseCase to perform soft delete (isActive: false)
    await this.putExtensionSettingsUseCase.execute({
      id,
      isActive: false,
    });

    return {
      message: `Extension settings with ID ${id} has been successfully deleted.`,
    };
  }
}
