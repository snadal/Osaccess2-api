import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { PostZoneDto } from 'src/modules/core/zone/commands/post-zone/post-zone.dto';
import { Zone } from 'src/modules/core/zone/entities/zone.entity';
import { GetZoneUseCase } from 'src/modules/core/zone/queries/get-zone/get-zone.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { Repository } from 'typeorm';

@Injectable({ scope: Scope.REQUEST })
export class PostZoneUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly repositoryService: RepositoryService,
    private readonly getZoneUseCase: GetZoneUseCase,
  ) {}

  async execute(postZoneDto: PostZoneDto): Promise<any> {
    // INPUT DESTRUCTURE

    const { name } = postZoneDto;

    // INPUT VALIDATION
    if (!name) {
      throw new BadRequestException(`Missing required fields.`);
    }

    // CONFLICT VALIDATION

    try {
      const _response = await this.getZoneUseCase.execute({ name });
      throw new ConflictException(`Zone with name ${name} already exists.`);
    } catch (error) {
      if (!(error instanceof NotFoundException)) {
        this.logger.warn('POST /zones', error.message);
        throw new UnprocessableEntityException(
          `Zone with name ${name} already exists.`,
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

    return { data: savedZone };
  }
}
