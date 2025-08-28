import { Inject, Injectable, NotFoundException, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { SpaceTag } from '../../entities/space-tag.entity';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { GetSpaceTagListDto } from './space-tag-list.dto';
import { REQUEST } from '@nestjs/core';

@Injectable({ scope: Scope.REQUEST })
export class GetSpaceTagListUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    @Inject(REQUEST) private readonly request: any,
  ) {}

  async execute(getSpaceTagListDto: GetSpaceTagListDto): Promise<any> {
    const { page = 1, limit = 10 } = getSpaceTagListDto;

    const spaceTagRepository: Repository<SpaceTag> =
      await this.repositoryService.getRepository(SpaceTag);

    const queryBuilder = spaceTagRepository.createQueryBuilder('spaceTag');

    queryBuilder.leftJoinAndSelect('spaceTag.spaces', 'spaces');

    const skip = (page - 1) * limit;
    queryBuilder.skip(skip).take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();

    if (!data.length) {
      throw new NotFoundException(
        `No space tags found. ${this.request.requestId}`,
      );
    }

    return {
      data,
      pagination: {
        resource: 'space tag',
        total,
        page,
        limit,
        lastPage: Math.ceil(total / limit),
      },
    };
  }
}
