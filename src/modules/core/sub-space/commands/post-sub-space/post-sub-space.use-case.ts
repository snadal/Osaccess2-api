import {
  Injectable,
  Scope,
  BadRequestException,
  ConflictException,
  UnprocessableEntityException,
  Inject,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { Repository } from 'typeorm';
import { PostSubSpaceDto } from './post-sub-space.dto';
import { SubSpace } from '../../entities/sub-space.entity';
import { Space } from 'src/modules/core/space/entities/space.entity';
import { GetSpaceUseCase } from 'src/modules/core/space/queries/get-space/get-space.use-case';
import {
  SPACE_ENTITY_INCLUDE_ENUM,
  SUB_SPACE_ENTITY_TYPE_ENUM,
} from 'src/lib/constants/enum.constant';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { PostLockSlotUseCase } from 'src/modules/core/lock-slot/commands/post-lock-slot/post-lock-slot.use-case';
import { REQUEST } from '@nestjs/core';

@Injectable({ scope: Scope.REQUEST })
export class PostSubSpaceUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly getSpaceUseCase: GetSpaceUseCase,
    private readonly postLockSlotUseCase: PostLockSlotUseCase,
    private readonly logger: ConsoleLoggerUseCase,
    @Inject(REQUEST) private readonly request: any,
  ) {}

  async execute(postSubSpaceDto: PostSubSpaceDto): Promise<any> {
    try {
      // INPUT DESTRUCTURE

      const {
        type,
        spaceId,
        name = 'Default',
        createDefaultLockSlot = true,
      } = postSubSpaceDto;

      // INPUT VALIDATION

      if (!type || !spaceId) {
        throw new BadRequestException(
          'Missing required fields. Please provide type, spaceId.',
        );
      }

      // RELATIONS VALIDATION

      let space: Space = null;

      try {
        space = await this.getSpaceUseCase.execute({
          id: spaceId,
          include: [SPACE_ENTITY_INCLUDE_ENUM.SUB_SPACES],
        });
      } catch (error) {
        if (error instanceof BadRequestException) {
          this.logger.warn('POST /spaces', error.message);
        }
      }

      if (!space) {
        throw new UnprocessableEntityException(
          `The space provided is not valid. ${this.request.requestId}`,
        );
      }

      // CONFLICT VALIDATION

      if (type === SUB_SPACE_ENTITY_TYPE_ENUM.DEFAULT) {
        const defaultSubSpaces = space.subSpaces.filter(
          subSpace => subSpace.type === SUB_SPACE_ENTITY_TYPE_ENUM.DEFAULT,
        );
        if (defaultSubSpaces.length >= 1) {
          throw new ConflictException(
            `Only one default sub-space is allowed per space. ${this.request.requestId}`,
          );
        }
      }

      // REPOSITORY

      const subSpaceRepository: Repository<SubSpace> =
        await this.repositoryService.getRepository(SubSpace);

      // CREATE MODEL

      const createdSubSpaceModel = subSpaceRepository.create(postSubSpaceDto);

      createdSubSpaceModel.name = name;
      createdSubSpaceModel.space = space;

      // SAVE MODEL TO DATABASE

      const savedSubSpace = await subSpaceRepository.save(createdSubSpaceModel);

      // CREATE AND ASOCCIATE A LOCKSLOT IF CREATE DEFAULT LOCKSLOT IS TRUE.

      if (createDefaultLockSlot) {
        try {
          await this.postLockSlotUseCase.execute({
            subSpaceId: savedSubSpace.id,
          });
        } catch (error) {
          this.logger.warn('POST /sub-spaces', error.message);
        }
      }

      // RESPONSE

      return savedSubSpace;
    } catch (error) {
      throw error;
    }
  }
}
