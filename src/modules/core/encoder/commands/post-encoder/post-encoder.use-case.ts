import {
  BadRequestException,
  Inject,
  Injectable,
  Scope,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { Encoder } from '../../entities/encoder.entity';
import { PostEncoderDto } from './post-encoder.dto';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { REQUEST } from '@nestjs/core';

/**
 * Este caso de uso se utiliza para crear un nuevo encoder.
 * Valida los datos de entrada y guarda el encoder en la base de datos.
 */

@Injectable({ scope: Scope.REQUEST })
export class PostEncoderUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: any,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerUseCase,
  ) {}

  async execute(postEncoderDto: PostEncoderDto): Promise<{ data: Encoder }> {
    try {
      // INPUT DESTRUCTURE
      const { type, name, description, url, mac, isACR } = postEncoderDto;

      // INPUT VALIDATION
      if (!type || !name) {
        throw new BadRequestException(
          `Campos requeridos faltantes: type, name.`,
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

      this.logger.info(
        'Encoder creado exitosamente',
        JSON.stringify({
          encoder: savedEncoder,
          requestId: this.request.requestId,
        }),
      );

      // RESPONSE
      return {
        data: savedEncoder,
      };
    } catch (error) {
      this.logger.error('Error al crear encoder', error);
      throw error;
    }
  }
}
