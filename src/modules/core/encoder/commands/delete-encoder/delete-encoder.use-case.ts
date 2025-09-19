import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { Encoder } from '../../entities/encoder.entity';
import { DeleteEncoderDto } from './delete-encoder.dto';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { REQUEST } from '@nestjs/core';

/**
 * Este caso de uso se utiliza para eliminar un encoder existente.
 * Realiza un soft delete marcando el encoder como inactivo.
 */

@Injectable({ scope: Scope.REQUEST })
export class DeleteEncoderUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: any,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerUseCase,
  ) {}

  async execute(deleteEncoderDto: DeleteEncoderDto): Promise<{ message: string }> {
    try {
      // INPUT DESTRUCTURE
      const { id } = deleteEncoderDto;

      // INPUT VALIDATION
      if (!id) {
        throw new BadRequestException(
          `Campo requerido faltante: id.`,
        );
      }

      // REPOSITORY
      const encoderRepository: Repository<Encoder> =
        await this.repositoryService.getRepository(Encoder);

      // FIND EXISTING ENCODER
      const existingEncoder = await encoderRepository.findOne({
        where: { id },
      });

      if (!existingEncoder) {
        throw new NotFoundException(`Encoder con ID ${id} no encontrado.`);
      }

      // SOFT DELETE - Mark as inactive
      await encoderRepository.save({
        ...existingEncoder,
        isActive: false,
      });

      this.logger.info(
        'Encoder eliminado exitosamente (soft delete)',
        JSON.stringify({
          encoderId: id,
          requestId: this.request.requestId,
        }),
      );

      // RESPONSE
      return {
        message: `Encoder con ID ${id} ha sido eliminado exitosamente.`,
      };
    } catch (error) {
      this.logger.error('Error al eliminar encoder', error);
      throw error;
    }
  }
}
