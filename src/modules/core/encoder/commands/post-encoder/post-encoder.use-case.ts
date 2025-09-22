import { BadRequestException, Inject, Injectable, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { Encoder } from '../../entities/encoder.entity';
import { PostEncoderDto } from './post-encoder.dto';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { REQUEST } from '@nestjs/core';

@Injectable({ scope: Scope.REQUEST })
export class PostEncoderUseCase {
  constructor(private readonly repositoryService: RepositoryService) {}

  async execute(postEncoderDto: PostEncoderDto): Promise<{ data: Encoder }> {
    try {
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
    } catch (error) {
      throw error;
    }
  }
}
