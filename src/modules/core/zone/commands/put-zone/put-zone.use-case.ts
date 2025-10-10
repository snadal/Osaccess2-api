import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { Repository } from 'typeorm';
import { Zone } from '../../entities/zone.entity';
import { GetZoneUseCase } from '../../queries/get-zone/get-zone.use-case';
import { PutZoneDto } from './put-zone.dto';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable()
export class PutZoneUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly getZoneUseCase: GetZoneUseCase,
    private readonly logger: ConsoleLoggerUseCase,
  ) {}

  async execute(putZoneDto: PutZoneDto): Promise<{ data: Zone }> {
    try {
      // INPUT DESTRUCTURE

      const { id, ...updateData } = putZoneDto;

      // INPUT VALIDATION

      if (!id) {
        throw new BadRequestException(
          `No identifier was provided. Please provide id `,
        );
      }

      // GET EXISTING ZONE

      let existingZone: Zone;
      try {
        const response = await this.getZoneUseCase.execute({ id });
        existingZone = response.data;
      } catch (error) {
        this.logger.warn('PUT /zones', error.message);
        throw new NotFoundException(`Zone not found.`);
      }

      // VALIDATE ISACTIVE STATE

      if (updateData.isActive !== undefined) {
        if (updateData.isActive === existingZone.isActive) {
          throw new BadRequestException(
            `Zone is already ${updateData.isActive ? 'active' : 'inactive'}.`,
          );
        }
      }

      // CHECK THAT THERE IS DATA TO UPDATE

      if (Object.keys(updateData).length === 0) {
        throw new BadRequestException(`No data was provided for updating.`);
      }

      // REPOSITORY

      const zoneRepository: Repository<Zone> =
        await this.repositoryService.getRepository(Zone);

      // UPDATE

      const updatedZone = await zoneRepository.save({
        ...existingZone,
        ...updateData,
      } as Zone);

      // RESPONSE

      return { data: updatedZone };
    } catch (error) {
      throw error;
    }
  }
}
