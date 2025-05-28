import {
  Injectable,
  ConflictException,
  Scope,
  NotFoundException,
  BadRequestException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';
import { PostSpaceDto } from './post-space.dto';
import { Space } from '../../entities/space.entity';
import { GetSpaceUseCase } from '../../queries/get-space/get-space.use-case';
import { GetBlockUseCase } from 'src/modules/core/block/queries/get-block/get-block.use-case';
import { Block } from 'src/modules/core/block/entities/block.entity';
import { PostSubSpaceUseCase } from 'src/modules/core/sub-space/commands/post-sub-space/post-sub-space.use-case';
import { SUB_SPACE_ENTITY_TYPE_ENUM } from 'src/lib/constants/enum.constant';
import { AppLoggerUseCase } from 'src/modules/core/log/app-logger/app-logger.use-case';

@Injectable({ scope: Scope.REQUEST })
export class PostSpaceUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
    private readonly getSpaceUseCase: GetSpaceUseCase,
    private readonly getBlockUseCase: GetBlockUseCase,
    private readonly postSubSpaceUseCase: PostSubSpaceUseCase,
    private readonly logger: AppLoggerUseCase,
  ) {}

  async execute(postSpaceDto: PostSpaceDto): Promise<any> {
    try {
      // INPUT DESTRUCTURE

      const {
        type,
        name,
        zoneId,
        floorId,
        createDefaultSubSpace = true,
      } = postSpaceDto;

      // INPUT VALIDATION

      if (!type || !name || !zoneId || !floorId) {
        throw new BadRequestException(
          'Missing required fields. Please provide type, name, zoneId, and floorId.',
        );
      }

      // CONFLICT VALIDATION

      try {
        await this.getSpaceUseCase.execute({ type, name });
        throw new ConflictException(
          `Space with type ${type} and name ${name} already exists.`,
        );
      } catch (error) {
        if (!(error instanceof NotFoundException)) {
          this.logger.warn('POST /spaces', error.message);
          throw new UnprocessableEntityException(
            `Space with type ${type} and name ${name} already exists.`,
          );
        }
      }

      // RELATIONS VALIDATION

      let zoneBlock: Block = null;
      let floorBlock: Block = null;

      try {
        zoneBlock = await this.getBlockUseCase.execute({ id: zoneId });

        if (zoneBlock.type !== 'zone') {
          throw new UnprocessableEntityException(
            `Invalid block type: Block with ID ${zoneId} must be a zone, but found type "${zoneBlock.type}"`,
          );
        }
      } catch (error) {
        if (error instanceof BadRequestException) {
          this.logger.warn('POST /spaces', error.message);
        }
      }

      try {
        floorBlock = await this.getBlockUseCase.execute({ id: floorId });

        if (floorBlock.type !== 'floor') {
          throw new UnprocessableEntityException(
            `Invalid block type: Block with ID ${floorId} must be a floor, but found type "${floorBlock.type}"`,
          );
        }
      } catch (error) {
        if (error instanceof BadRequestException) {
          this.logger.warn('POST /spaces', error.message);
        }
      }

      if (!zoneBlock || !floorBlock) {
        throw new UnprocessableEntityException(
          'The provided zone and floor blocks must exist and be of the correct type.',
        );
      }

      // REPOSITORY

      const spaceRepository: Repository<Space> =
        await this.tenantRepositoryService.getRepository(Space);

      // CREATE MODEL

      const createdSpaceModel = spaceRepository.create(postSpaceDto);

      createdSpaceModel.zone = zoneBlock;
      createdSpaceModel.floor = floorBlock;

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

      return savedSpace;
    } catch (error) {
      throw error;
    }
  }
}
