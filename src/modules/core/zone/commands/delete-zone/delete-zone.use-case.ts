import {
  Injectable,
  Scope,
  Logger,
  BadRequestException,
  NotFoundException,
  Inject,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { GetZoneUseCase } from '../../queries/get-zone/get-zone.use-case';
import { DeleteZoneDto } from './delete-zone.dto';
import { Zone } from '../../entities/zone.entity';
import { Repository } from 'typeorm';
import { ZONE_ENTITY_INCLUDE_ENUM } from 'src/lib/constants/enum.constant';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class DeleteZoneUseCase {
  // CONSTRUCTOR
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly repositoryService: RepositoryService,
    private readonly getZoneUseCase: GetZoneUseCase,
  ) {}

  // FUNCTION
  async execute(deleteZoneDto: DeleteZoneDto): Promise<{ message: string }> {
    try {
      // INPUT DESTRUCTURE

      const { id } = deleteZoneDto;

      // INPUT VALIDATION

      if (!id) {
        throw new BadRequestException(`Zone ID is required.`);
      }
      // REPOSITORIES

      const zoneRepository: Repository<Zone> =
        await this.repositoryService.getRepository(Zone);

      const response = await this.getZoneUseCase.execute({
        id,
        include: [ZONE_ENTITY_INCLUDE_ENUM.FLOORS],
      });

      const zone = response.data;

      if (!zone) {
        throw new NotFoundException(
          `Zone with id ${id} not found or already deleted.}`,
        );
      }

      // SOFT DELETE ZONE
      zone.isActive = false;
      await zoneRepository.save(zone);

      return {
        message: `Zone with id ${id} has been successfully deleted.`,
      };
    } catch (error) {
      this.logger.warn('DELETE /zone', error.message);
      throw error;
    }
  }
}
