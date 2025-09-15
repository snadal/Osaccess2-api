import {
  Injectable,
  ConflictException,
  Scope,
  NotFoundException,
  BadRequestException,
  UnprocessableEntityException,
  Inject,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { PostSpaceDto } from './post-space.dto';
import { Space } from '../../entities/space.entity';
import { GetSpaceUseCase } from '../../queries/get-space/get-space.use-case';
import { GetFloorUseCase } from 'src/modules/core/floor/queries/get-floor/get-floor.use-case';
import { PostSubSpaceUseCase } from 'src/modules/core/sub-space/commands/post-sub-space/post-sub-space.use-case';
import { SUB_SPACE_ENTITY_TYPE_ENUM } from 'src/lib/constants/enum.constant';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { Floor } from 'src/modules/core/floor/entities/floor.entity';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class PostSpaceUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly repositoryService: RepositoryService,
    private readonly getSpaceUseCase: GetSpaceUseCase,
    private readonly getFloorUseCase: GetFloorUseCase,
    private readonly postSubSpaceUseCase: PostSubSpaceUseCase,
  ) {}

  async execute(postSpaceDto: PostSpaceDto): Promise<{ data: Space }> {
    try {
      // INPUT DESTRUCTURE

      const {
        type,
        code,
        floorId,
        createDefaultSubSpace = true,
      } = postSpaceDto;

      // INPUT VALIDATION

      if (!type || !code || !floorId) {
        throw new BadRequestException(
          `Missing required fields. Please provide type, code, and floorId.`,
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

      // CREATE AND ASSOCIATE A SUBSPACE IF CREATE DEFAULT SUBSPACE IS TRUE.

      if (createDefaultSubSpace) {
        try {
          await this.postSubSpaceUseCase.execute({
            type: SUB_SPACE_ENTITY_TYPE_ENUM.DEFAULT,
            spaceId: savedSpace.id,
          });
        } catch (error) {
          this.logger.warn('POST /spaces', error.message);
        }
      }

      // RESPONSE

      return { data: savedSpace };
    } catch (error) {
      throw error;
    }
  }
}
