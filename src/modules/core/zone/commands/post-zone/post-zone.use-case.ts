import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { PostZoneDto } from './post-zone.dto';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { Zone } from '../../entities/zone.entity';
import { Repository } from 'typeorm';
import { GetZoneUseCase } from '../../queries/get-zone/get-zone.use-case';
import { REQUEST } from '@nestjs/core';

@Injectable({ scope: Scope.REQUEST })
export class PostZoneUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: any,
    private readonly repositoryService: RepositoryService,
    private readonly getZoneUseCase: GetZoneUseCase,
    private readonly logger: ConsoleLoggerUseCase,
  ) {}

  async execute(postZoneDto: PostZoneDto): Promise<any> {
    try {
      // INPUT DESTRUCTURE

      const { name } = postZoneDto;

      // INPUT VALIDATION

      if (!name) {
        throw new BadRequestException(
          `Missing required fields. ${this.request.requestId}`,
        );
      }

      // CONFLICT VALIDATION

      try {
        await this.getZoneUseCase.execute({ name });
        throw new ConflictException(
          `Zone with name ${name} already exists. ${this.request.requestId}`,
        );
      } catch (error) {
        if (!(error instanceof NotFoundException)) {
          this.logger.warn('POST /zones', error.message);
          throw new UnprocessableEntityException(
            `Zone with name ${name} already exists. ${this.request.requestId}`,
          );
        }
      }

      // REPOSITORY

      const zoneRepository: Repository<Zone> =
        await this.repositoryService.getRepository(Zone);

      // CREATE MODEL

      const createdZoneModel = zoneRepository.create(postZoneDto);

      // SAVE MODEL TO DATABASE

      const savedZone = await zoneRepository.save(createdZoneModel);

      // RESPONSE

      return savedZone;
    } catch (error) {
      throw error;
    }
  }
}
