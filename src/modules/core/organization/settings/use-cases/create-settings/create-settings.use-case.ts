import { Injectable, Scope } from '@nestjs/common';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { Settings } from '../../entities/settings.entity';
import { assertNoActiveSettingsExist } from '../../shared/settings-singleton.util';
import { CreateSettingsDto } from './create-settings.dto';

@Injectable({ scope: Scope.REQUEST })
export class CreateSettingsUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    createSettingsDto: CreateSettingsDto,
  ): Promise<CommonSingleResponseDto<Settings>> {
    // INPUT DESTRUCTURING

    const { ...rest } = createSettingsDto;

    // INPUT VALIDATION

    // REPOSITORY

    const settingsRepository: Repository<Settings> =
      await this.repositoryService.getRepository(Settings);

    await assertNoActiveSettingsExist(settingsRepository);

    // CREATE MODEL

    const createdSettingsModel = settingsRepository.create({
      ...rest,
      isActive: true,
    });

    // SAVE NEW MODEL TO DATABASE

    const savedSettings = await RepositoryUtils.save({
      repository: settingsRepository,
      entity: createdSettingsModel,
      operation: 'creating',
      logger: this.logger,
    });

    // RESPONSE

    return { data: savedSettings };
  }
}
