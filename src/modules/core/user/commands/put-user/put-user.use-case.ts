import {
  Injectable,
  ConflictException,
  BadRequestException,
  NotFoundException,
  Inject,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { Repository } from 'typeorm';
import { User } from '../../entities/user.entity';
import { PutUserDto } from './put-user.dto';
import { GetUserUseCase } from '../../queries/get-user/get-user.use-case';

@Injectable()
export class PutUserUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly getUserUseCase: GetUserUseCase,
  ) {}

  async execute(putUserDto: PutUserDto): Promise<User> {
    try {
      // Extraer el ID y los datos a actualizar
      const { id, ...updateData } = putUserDto;

      // Validar que se proporcione un ID
      if (!id) {
        throw new BadRequestException(
          'Se requiere el ID del usuario para actualizar',
        );
      }

      // Buscar el usuario existenteb
      let existingUser: User;
      try {
        existingUser = await this.getUserUseCase.execute({ id });
      } catch (error) {
        throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
      }

      // Validar conflicto de email si se está actualizando
      if (updateData.email && updateData.email !== existingUser.email) {
        // Buscar si existe otro usuario con el mismo email (incluyendo inactivos)
        const userRepository: Repository<User> =
          await this.repositoryService.getRepository(User);

        const userWithSameEmail = await userRepository.findOne({
          where: { email: updateData.email },
        });

        if (userWithSameEmail && userWithSameEmail.id !== existingUser.id) {
          throw new ConflictException(
            `Ya existe otro usuario con el email "${updateData.email}"`,
          );
        }
      }

      // Verificar que hay datos para actualizar
      if (Object.keys(updateData).length === 0) {
        throw new BadRequestException(
          'No se proporcionaron datos para actualizar ',
        );
      }

      // Obtener repositorio
      const userRepository: Repository<User> =
        await this.repositoryService.getRepository(User);

      // Actualizar usuario
      const updatedUser = await userRepository.save({
        ...existingUser,
        ...updateData,
        id: existingUser.id, // Asegurar que el ID no cambie
      });

      return updatedUser;
    } catch (error) {
      throw error;
    }
  }
}
