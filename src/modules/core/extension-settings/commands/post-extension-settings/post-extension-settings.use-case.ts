import { BadRequestException, Inject, Injectable, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { ExtensionSettings } from '../../entities/extension-settings.entity';
import { PostExtensionSettingsDto } from './post-extension-settings.dto';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { REQUEST } from '@nestjs/core';

@Injectable({ scope: Scope.REQUEST })
export class PostExtensionSettingsUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerUseCase,
  ) {}

  async execute(
    postExtensionSettingsDto: PostExtensionSettingsDto,
  ): Promise<{ data: ExtensionSettings }> {
    try {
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
    } catch (error) {
      throw error;
    }
  }
}
