import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { ExtensionSettings } from '../../entities/extension-settings.entity';
import { GetExtensionSettingsUseCase } from '../../queries/get-extension-settings/get-extension-settings.use-case';
import { PutExtensionSettingsDto } from './put-extension-settings.dto';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { Repository } from 'typeorm';

@Injectable()
export class PutExtensionSettingsUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly getExtensionSettingsUseCase: GetExtensionSettingsUseCase,
    private readonly logger: ConsoleLoggerUseCase,
  ) {}

  async execute(
    putExtensionSettingsDto: PutExtensionSettingsDto,
  ): Promise<{ data: ExtensionSettings }> {
    try {
      // INPUT DESTRUCTURE
      const { id, ...updateData } = putExtensionSettingsDto;

      // INPUT VALIDATION
      if (!id) {
        throw new BadRequestException(
          `No identifier was provided. Please provide id.`,
        );
      }

      // GET EXISTING EXTENSION SETTINGS
      let existingExtensionSettings: ExtensionSettings;
      try {
        const response = await this.getExtensionSettingsUseCase.execute({ id });
        existingExtensionSettings = response.data;
      } catch (error) {
        this.logger.warn('PUT /extension-settings', error.message);
        throw new NotFoundException(
          `Extension settings with ID ${id} not found.`,
        );
      }

      // CHECK THAT THERE IS DATA TO UPDATE
      if (Object.keys(updateData).length === 0) {
        throw new BadRequestException(`No data was provided for updating.`);
      }

      // REPOSITORY
      const extensionSettingsRepository: Repository<ExtensionSettings> =
        await this.repositoryService.getRepository(ExtensionSettings);

      // UPDATE
      const updatedExtensionSettings = await extensionSettingsRepository.save({
        ...existingExtensionSettings,
        ...updateData,
      } as ExtensionSettings);

      // RESPONSE
      return { data: updatedExtensionSettings };
    } catch (error) {
      throw error;
    }
  }
}
