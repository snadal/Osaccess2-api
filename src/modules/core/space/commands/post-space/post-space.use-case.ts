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
import { Floor } from 'src/modules/core/floor/entities/floor.entity';
import { GetFloorUseCase } from 'src/modules/core/floor/queries/get-floor/get-floor.use-case';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { PostSpaceDto } from 'src/modules/core/space/commands/post-space/post-space.dto';
import { Space } from 'src/modules/core/space/entities/space.entity';
import { GetSpaceUseCase } from 'src/modules/core/space/queries/get-space/get-space.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { Repository } from 'typeorm';

@Injectable({ scope: Scope.REQUEST })
export class PostSpaceUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly repositoryService: RepositoryService,
    private readonly getSpaceUseCase: GetSpaceUseCase,
    private readonly getFloorUseCase: GetFloorUseCase,
  ) {}

  async execute(postSpaceDto: PostSpaceDto): Promise<{ data: Space }> {
    // INPUT DESTRUCTURE

    const { floorId, type, code } = postSpaceDto;

    // INPUT VALIDATION

    if (!floorId || !type || !code) {
      throw new BadRequestException(
        `Missing required fields. Please provide floorId, type, and code.`,
      );
    }

    // CONFLICT VALIDATION

    try {
      await this.getSpaceUseCase.execute({ type, code });
      throw new ConflictException(
        `Space with type ${type} and code ${code} already exists.`,
      );
    } catch (error) {
      if (!(error instanceof NotFoundException)) {
        this.logger.warn('POST /spaces', error.message);
        throw new UnprocessableEntityException(
          `Space with type ${type} and code ${code} already exists.`,
        );
      }
    }

    // RELATIONS VALIDATION

    let floor: Floor = null;

    try {
      const response = await this.getFloorUseCase.execute({ id: floorId });
      floor = response.data;
    } catch (error) {
      if (error instanceof BadRequestException) {
        this.logger.warn('POST /spaces', error.message);
      }
    }
    if (!floor) {
      throw new UnprocessableEntityException(
        `The provided floor must exist and be of the correct type.`,
      );
    }

    // REPOSITORY

    const spaceRepository: Repository<Space> =
      await this.repositoryService.getRepository(Space);

    // CREATE MODEL

    const createdSpaceModel = spaceRepository.create(postSpaceDto);

    createdSpaceModel.floor = floor;

    // SAVE MODEL TO DATABASE

    const savedSpace = await spaceRepository.save(createdSpaceModel);

    // RESPONSE

    return { data: savedSpace };
  }
}
