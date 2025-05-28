import {
  Injectable,
  ConflictException,
  Scope,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';
import { PostBlockDto } from './post-block.dto';
import { Block } from '../../entities/block.entity';
import { GetBlockUseCase } from '../../queries/get-block/get-block.use-case';
import { Repository } from 'typeorm';
import { BLOCK_ENTITY_TYPE_ENUM } from 'src/lib/constants/enum.constant';
import { AppLoggerUseCase } from 'src/modules/core/log/app-logger/app-logger.use-case';

@Injectable({ scope: Scope.REQUEST })
export class PostBlockUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
    private readonly getBlockUseCase: GetBlockUseCase,
    private readonly logger: AppLoggerUseCase,
  ) {}

  async execute(postBlockDto: PostBlockDto): Promise<any> {
    try {
      // INPUT DESTRUCTURE

      const { type, index, name } = postBlockDto;

      // INPUT VALIDATION

      if (!type || !name) {
        throw new BadRequestException(
          'Missing required fields. Please provide type and name.',
        );
      }

      if (type === BLOCK_ENTITY_TYPE_ENUM.FLOOR && !index) {
        throw new BadRequestException(
          'Missing required field. Please provide index for floor type.',
        );
      }

      // CONFLICT VALIDATION

      try {
        await this.getBlockUseCase.execute({ name });
        throw new ConflictException(`Block with name ${name} already exists.`);
      } catch (error) {
        if (!(error instanceof NotFoundException)) {
          this.logger.warn('POST /blocks', error.message);
          throw error;
        }
      }

      if (type === BLOCK_ENTITY_TYPE_ENUM.FLOOR) {
        try {
          await this.getBlockUseCase.execute({ type, index });
          throw new ConflictException(
            `Block with type ${type} and index ${index} already exists.`,
          );
        } catch (error) {
          if (!(error instanceof NotFoundException)) {
            this.logger.warn('POST /blocks', error.message);
            throw error;
          }
        }
      }

      // REPOSITORY

      const blockRepository: Repository<Block> =
        await this.tenantRepositoryService.getRepository(Block);

      // CREATE MODEL

      const createdBlockModel = blockRepository.create(postBlockDto);

      // SAVE MODEL TO DATABASE

      const savedBlock = await blockRepository.save(createdBlockModel);

      // RESPONSE

      return savedBlock;
    } catch (error) {
      throw error;
    }
  }
}
