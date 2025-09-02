import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { Repository } from 'typeorm';
import { Zone } from '../../entities/zone.entity';
import { GetZoneUseCase } from '../../queries/get-zone/get-zone.use-case';
import { PutZoneDto } from './put-zone.dto';

@Injectable()
export class PutZoneUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly getZoneUseCase: GetZoneUseCase,
  ) {}

  async execute(putZoneDto: PutZoneDto): Promise<Zone> {
    try {
      // Extraer el ID y los datos a actualizar
      const { id, ...updateData } = putZoneDto;

      // Validar que se proporcione un ID
      if (!id) {
        throw new BadRequestException('Se requiere el ID de la zona para actualizar');
      }

      // Buscar la zona existente
      let existingZone: Zone;
      try {
        existingZone = await this.getZoneUseCase.execute({ id });
      } catch (error) {
        throw new NotFoundException(`Zona con ID ${id} no encontrada`);
      }

      // Verificar que hay datos para actualizar
      if (Object.keys(updateData).length === 0) {
        throw new BadRequestException('No se proporcionaron datos para actualizar');
      }

      // Obtener repositorio
      const zoneRepository: Repository<Zone> = 
        await this.repositoryService.getRepository(Zone);

      // Actualizar zona
      const updatedZone = await zoneRepository.save({
        ...existingZone,
        ...updateData,
      } as Zone);

      return updatedZone;
    } catch (error) {
      throw error;
    }
  }
}
