import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { SpaceTag } from '../../entities/space-tag.entity';
import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';
import { GetSpaceTagListDto } from './space-tag-list.dto';


@Injectable({ scope: Scope.REQUEST })
export class GetSpaceTagListUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
  ) {}

  async execute(getSpaceTagListDto: GetSpaceTagListDto): Promise<any> {
    const { page = 1, limit = 10 } = getSpaceTagListDto;

    const spaceTagRepository: Repository<SpaceTag> =
      await this.tenantRepositoryService.getRepository(SpaceTag);

    const queryBuilder = spaceTagRepository.createQueryBuilder('spaceTag');

    queryBuilder.leftJoinAndSelect('spaceTag.spaces', 'spaces');

    const skip = (page - 1) * limit;
    queryBuilder.skip(skip).take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();

    if (!data.length) {
      throw new NotFoundException('No space tags found.');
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
