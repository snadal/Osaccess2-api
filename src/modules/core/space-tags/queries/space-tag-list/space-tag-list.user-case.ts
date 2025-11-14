import { Inject, Injectable, NotFoundException, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import {
  COMMON_PAGINATION_ORDER_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
} from 'src/lib/constants/entity-enum.constant';
import { SpaceTag } from 'src/modules/core/space-tags/entities/space-tag.entity';
import { GetSpaceTagListDto } from 'src/modules/core/space-tags/queries/space-tag-list/space-tag-list.dto';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonListResponseDto } from 'src/shared/common/dto/common-response.dto';
import { buildListResponse } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

@Injectable({ scope: Scope.REQUEST })
export class GetSpaceTagListUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    getSpaceTagListDto: GetSpaceTagListDto,
  ): Promise<CommonListResponseDto<SpaceTag>> {
    const { page = 1, limit = 10 } = getSpaceTagListDto;

    const spaceTagRepository: Repository<SpaceTag> =
      await this.repositoryService.getRepository(SpaceTag);

    const queryBuilder = spaceTagRepository.createQueryBuilder('spaceTag');

    queryBuilder.leftJoinAndSelect('spaceTag.spaces', 'spaces');

    const skip = (page - 1) * limit;
    queryBuilder.skip(skip).take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();
    if (!data.length) {
      throw new NotFoundException(`No space tags found.`);
    }

    return buildListResponse({
      data,
      total,
      page,
      limit,
      sort: COMMON_PAGINATION_SORT_ENUM.UPDATED_AT,
      order: COMMON_PAGINATION_ORDER_ENUM.ASC,
    });
  }
}
