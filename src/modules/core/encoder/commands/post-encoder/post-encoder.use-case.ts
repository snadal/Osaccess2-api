import { BadRequestException, Injectable, Scope } from '@nestjs/common';
import { PostEncoderDto } from 'src/modules/core/encoder/commands/post-encoder/post-encoder.dto';
import { Encoder } from 'src/modules/core/encoder/entities/encoder.entity';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { Repository } from 'typeorm';

@Injectable({ scope: Scope.REQUEST })
export class PostEncoderUseCase {
  constructor(private readonly repositoryService: RepositoryService) {}

  async execute(postEncoderDto: PostEncoderDto): Promise<{ data: Encoder }> {
    // INPUT DESTRUCTURE
    const { type, name, description, url, mac, isACR } = postEncoderDto;

    // INPUT VALIDATION
    if (!type) {
      throw new BadRequestException(
        `Missing required fields. Please provide type`,
      );
    } else if (!name) {
      throw new BadRequestException(
        `Missing required fields. Please provide name`,
      );
    }

    // REPOSITORY
    const encoderRepository: Repository<Encoder> =
      await this.repositoryService.getRepository(Encoder);

    // CREATE MODEL
    const createdEncoderModel = encoderRepository.create({
      type,
      name,
      description,
      url,
      mac,
      isACR: isACR ?? false,
      isActive: true,
    });

    // SAVE MODEL TO DATABASE
    const savedEncoder = await encoderRepository.save(createdEncoderModel);

    // RESPONSE
    return {
      data: savedEncoder,
    };
  }
}
