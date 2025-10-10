import { Injectable, Scope } from '@nestjs/common';
import { PostExtensionSettingsDto } from 'src/modules/core/extension-settings/commands/post-extension-settings/post-extension-settings.dto';
import { ExtensionSettings } from 'src/modules/core/extension-settings/entities/extension-settings.entity';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { Repository } from 'typeorm';

@Injectable({ scope: Scope.REQUEST })
export class PostExtensionSettingsUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerUseCase,
  ) {}

  async execute(
    postExtensionSettingsDto: PostExtensionSettingsDto,
  ): Promise<{ data: ExtensionSettings }> {
    // INPUT DESTRUCTURE
    const { hotelManagementCheckInDefaultReservationDays, ...rest } =
      postExtensionSettingsDto;

    // REPOSITORY
    const extensionSettingsRepository: Repository<ExtensionSettings> =
      await this.repositoryService.getRepository(ExtensionSettings);

    // CREATE MODEL
    const createdExtensionSettingsModel = extensionSettingsRepository.create({
      hotelManagementCheckInDefaultReservationDays,
      ...rest,
      isActive: true,
    });

    // SAVE MODEL TO DATABASE
    const savedExtensionSettings = await extensionSettingsRepository.save(
      createdExtensionSettingsModel,
    );

    // RESPONSE
    return {
      data: savedExtensionSettings,
    };
  }
}
