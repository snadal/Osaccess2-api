import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { PostFloorDto } from './post-floor.dto';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { GetZoneUseCase } from 'src/modules/core/zone/queries/get-zone/get-zone.use-case';
import { Floor } from '../../entities/floor.entity';
import { Zone } from 'src/modules/core/zone/entities/zone.entity';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { Repository } from 'typeorm';
import { GetFloorUseCase } from '../../queries/get-floor/get-floor.use-case';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class PostFloorUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly repositoryService: RepositoryService,
    private readonly getZoneUseCase: GetZoneUseCase,
    private readonly getFloorUseCase: GetFloorUseCase,
  ) {}

  async execute(postFloorDto: PostFloorDto): Promise<{ data: Floor }> {
    try {
      // INPUT DESTRUCTURE

      const { zoneId, name } = postFloorDto;

      // INPUT VALIDATION

      if (!zoneId || !name) {
        throw new BadRequestException(`Missing required fields.`);
      }

      // CONFLICT VALIDATION

      try {
        await this.getFloorUseCase.execute({ name });
        throw new ConflictException(`Floor with name ${name} already exists.`);
      } catch (error) {
        if (!(error instanceof NotFoundException)) {
          this.logger.warn('POST /floors', error.message);
          throw new UnprocessableEntityException(
            `Floor with name ${name} already exists.`,
          );
        }
      }

      // RELATIONS VALIDATION

      let zone: Zone = null;

      try {
        const response = await this.getZoneUseCase.execute({ id: zoneId });
        zone = response.data;
      } catch (error) {
        if (error instanceof BadRequestException) {
          this.logger.warn('POST /floors', error.message);
        }
      }

      if (!zone) {
        throw new UnprocessableEntityException(
          `The provided zone must exist and be of the correct type.`,
        );
      }

      // REPOSITORY

      const floorRepository: Repository<Floor> =
        await this.repositoryService.getRepository(Floor);

      // CREATE MODEL

      const createdFloorModel = floorRepository.create(postFloorDto);

      createdFloorModel.zone = zone;

      // SAVE MODEL TO DATABASE

      const savedFloor = await floorRepository.save(createdFloorModel);

      // RESPONSE

      return { data: savedFloor };
    } catch (error) {
      throw error;
    }
  }
}
