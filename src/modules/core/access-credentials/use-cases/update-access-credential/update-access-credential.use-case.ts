import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { AccessCredential } from '../../entities/access-credential.entity';
import { GetAccessCredentialUseCase } from '../get-access-credential/get-access-credential.use-case';
import { UpdateAccessCredentialDto } from './update-access-credential.dto';

@Injectable({ scope: Scope.REQUEST })
export class UpdateAccessCredentialUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
    private readonly getAccessCredentialUseCase: GetAccessCredentialUseCase,
  ) {}

  async execute(
    updateAccessCredentialDto: UpdateAccessCredentialDto,
  ): Promise<CommonSingleResponseDto<AccessCredential>> {
    // INPUT DESTRUCTURING

    const { id } = updateAccessCredentialDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({ id });

    // GET EXISTING ACCESS_CREDENTIAL

    let existingAccessCredential: AccessCredential;
    try {
      const response = await this.getAccessCredentialUseCase.execute({ id });
      existingAccessCredential = response.data;
    } catch (error) {
      this.logger.warn('PUT /access-credentials', error.message);
      throw new NotFoundException(`AccessCredential not found.`);
    }

    // VALIDATE DATES

    ValidationUtils.validateDateRange(
      updateAccessCredentialDto.validFrom,
      updateAccessCredentialDto.validTo,
    );

    // CHECK THAT THERE IS DATA TO UPDATE
    const { id: _, ...updateData } = updateAccessCredentialDto;
    if (Object.keys(updateData).length === 0) {
      return {
        data: existingAccessCredential,
      };
    }

    // REPOSITORY

    const accessCredentialRepository: Repository<AccessCredential> =
      await this.repositoryService.getRepository(AccessCredential);

    // UPDATE

    await RepositoryUtils.update({
      repository: accessCredentialRepository,
      criteria: id,
      partialEntity: updateData,
      operation: 'updating',
      logger: this.logger,
    });

    // GET UPDATED ACCESS_CREDENTIAL
    const updatedAccessCredentialResponse =
      await this.getAccessCredentialUseCase.execute({ id });
    const updated = updatedAccessCredentialResponse.data;

    // RESPONSE

    return { data: updated };
  }
}
