import {
  Injectable,
  ConflictException,
  Scope,
  NotFoundException,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';
import { PostSubSpaceDto } from './post-sub-space.dto';
import { SubSpace } from '../../entities/sub-space.entity';
import { GetSubSpaceUseCase } from '../../queries/get-sub-space/get-sub-space.use-case';
import { Space } from 'src/modules/core/space/entities/space.entity';
import { GetSpaceUseCase } from 'src/modules/core/space/queries/get-space/get-space.use-case';

@Injectable({ scope: Scope.REQUEST })
export class PostSubSpaceUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
    private readonly getSubSpaceUseCase: GetSubSpaceUseCase,
    private readonly getSpaceUseCase: GetSpaceUseCase,
  ) {}

  async execute(postSubSpaceDto: PostSubSpaceDto): Promise<any> {
    try {
      //console.log('PostSubSpaceUseCase with postSubSpaceDto:', postSubSpaceDto);

      // Descructure DTO fields.
      const { type, spaceId, ...rest } = postSubSpaceDto;

      // Validate the required fields.
      if (!type || !spaceId) {
        throw new NotFoundException(
          'Missing required fields. Please provide type, spaceId.',
        );
      }

      // Set the SubSpace name to default if not provided.
      // Default is the default value.
      let { name } = rest;

      if (!name) {
        name = 'default';
      }

      // Check if the requested SubSpace conflicts with existing SubSpaces.
      /* let existingSubSpace: SubSpace | null = null;

      // Check if a SubSpace with the same name already exists.
      try {
        existingSubSpace = await this.getSubSpaceUseCase.execute({
          type,
          name,
        });
      } catch (error) {
        if (!(error instanceof NotFoundException)) {
          throw error;
        }
      }

      if (existingSubSpace) {
        throw new ConflictException(
          `SubSpace with name ${name} already exists.`,
        );
      } */

      // Get Building and Floor Blocks.
      let space: Space = null;

      // Get Building Block.
      try {
        space = await this.getSpaceUseCase.execute({
          id: spaceId,
        });
      } catch (error) {
        throw new NotFoundException(`Space with id ${spaceId} not found.`);
      }

      // Check if the building and floor blocks have been found.
      if (!space) {
        throw new NotFoundException('Space are required to create a SubSpace.');
      }

      // Retrieve the SubSpace repository dynamically.
      const SubSpaceRepository: Repository<SubSpace> =
        await this.tenantRepositoryService.getRepository(SubSpace);

      // Create the new SubSpace.
      const createdSubSpace = SubSpaceRepository.create(postSubSpaceDto);

      // Set name to the SubSpace.
      createdSubSpace.name = name;

      // Set the Building and Floor Blocks to SubSpace.
      createdSubSpace.space = space;

      // Save the SubSpace.
      const savedSubSpace = await SubSpaceRepository.save(createdSubSpace);

      // Return the saved SubSpace.
      return savedSubSpace;
    } catch (error) {
      throw error;
    }
  }
}
