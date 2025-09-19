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
import { PutEncoderDto } from './put-encoder.dto';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { REQUEST } from '@nestjs/core';

/**
 * Este caso de uso se utiliza para actualizar un encoder existente.
 * Valida los datos de entrada y actualiza el encoder en la base de datos.
 */

@Injectable({ scope: Scope.REQUEST })
export class PutEncoderUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: any,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerUseCase,
  ) {}

  async execute(putEncoderDto: PutEncoderDto): Promise<{ data: Encoder }> {
    try {
      // INPUT DESTRUCTURE
      const { id, type, name, description, url, mac, isACR, isActive } = putEncoderDto;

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

      // UPDATE MODEL
      const updateData: Partial<Encoder> = {};
      
      if (type !== undefined) updateData.type = type;
      if (name !== undefined) updateData.name = name;
      if (description !== undefined) updateData.description = description;
      if (url !== undefined) updateData.url = url;
      if (mac !== undefined) updateData.mac = mac;
      if (isACR !== undefined) updateData.isACR = isACR;
      if (isActive !== undefined) updateData.isActive = isActive;

      // SAVE UPDATED MODEL TO DATABASE
      const updatedEncoder = await encoderRepository.save({
        ...existingEncoder,
        ...updateData,
      });

      this.logger.info(
        'Encoder actualizado exitosamente',
        JSON.stringify({
          encoder: updatedEncoder,
          requestId: this.request.requestId,
        }),
      );

      // RESPONSE
      return {
        data: updatedEncoder,
      };
    } catch (error) {
      this.logger.error('Error al actualizar encoder', error);
      throw error;
    }
  }
}
