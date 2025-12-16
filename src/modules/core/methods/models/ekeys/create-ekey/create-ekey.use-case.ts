import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import {
  EXTENSION_SETTINGS_ENTITY_FIELDS_ENUM,
  METHOD_ENTITY_INCLUDE_ENUM,
  PERMISSION_ENTITY_INCLUDE_ENUM,
} from 'src/lib/constants/entity-enum.constant';
import { ExtensionSettings } from 'src/modules/core/extension-settings/entities/extension-settings.entity';
import { GetExtensionSettingsUseCase } from 'src/modules/core/extension-settings/use-cases/get-extension-settings/get-extension-settings.use-case';
import { GetMethodUseCase } from 'src/modules/core/methods/use-cases/get-method/get-method.use-case';
import { GetPermissionUseCase } from 'src/modules/core/permissions/use-cases/get-permission/get-permission.use-case';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

import { CreateEKeyDto } from './create-ekey.dto';
import { Method } from '../../../entities/method.entity';
import { User } from 'src/modules/core/users/entities/user.entity';
import { GetUserUseCase } from 'src/modules/core/users/use-cases/get-user/get-user.use-case';
import { PostOmnilockUserRegisterUseCase } from 'src/modules/integrations/omnilock/user/commands/post-omnilock-user-register/post-omnilock-user-register.use-case';
import { UpdateUserUseCase } from 'src/modules/core/users/use-cases/update-user/update-user.use-case';

@Injectable({ scope: Scope.REQUEST })
export class CreateEkeyUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly getExtensionSettingsUseCase: GetExtensionSettingsUseCase,
    private readonly getMethodUseCase: GetMethodUseCase,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly getPermissionUseCase: GetPermissionUseCase,
    private readonly postOmnilockUserRegisterUseCase: PostOmnilockUserRegisterUseCase,
    private readonly updateUserUseCase: UpdateUserUseCase,

    private readonly logger: ConsoleLoggerService,
  ) { }

  async execute(createEKeyDto: CreateEKeyDto): Promise<any> {
    console.log(createEKeyDto, '---- create -- ')


    const { methodId, ...rest } = createEKeyDto;

    //OBTENER EL TENANT DESDE REQUEST
    const tenantId = (this.request as any)?.tenant?.id;

    if (!tenantId) {
      throw new BadRequestException('Tenant Id not found in request context.');
    }

    //VALIDAR QUE TIENE EKEY
    let extensionSettings: ExtensionSettings = null;

    try {
      const responseExtensionSettings = await this.getExtensionSettingsUseCase.execute({
        id: tenantId, fields: [
          EXTENSION_SETTINGS_ENTITY_FIELDS_ENUM.HAS_EKEY_METHOD_EXTENSION,
        ],
      });

      extensionSettings = responseExtensionSettings?.data;
    } catch (error) {
      this.logger.error('Extension settings  has note Ekey method ', error);
      throw new UnprocessableEntityException(
        'Extension settings not found for tenant..',
      );
    }

    // Obtener usuario que es propietario del permission del método

    if (!methodId) {
      throw new BadRequestException('methodId is required.');
    }

    let method: Method;
    try {
      const methodResponse = await this.getMethodUseCase.execute({
        id: methodId,
        includeRelations: [METHOD_ENTITY_INCLUDE_ENUM.PERMISSION],
      });
      method = methodResponse?.data;
      console.log("--------method", method, "--------")

    } catch (error) {
      this.logger.error('Error getting method', error);
      throw new UnprocessableEntityException('Failed to retrieve method.');
    }

    const permission = method?.permission;
    console.log("--------permission", permission, "--------")

    if (!permission?.id) {
      throw new NotFoundException('Method or permission not found.');
    }

    const ownerId = (permission as any)?.ownerId;

    console.log("--------Owner", ownerId, "--------")
    if (!ownerId) {
      throw new NotFoundException('Permission ownerId not found.');
    }

    // Verificamos si el usuario del paso 2, tiene omnilock Username y Password, 
    // si tiene lo reutilizamos (usuario de omnilock), si no tiene, crear un usuario nuevo en omnilock y guardamos las credenciales en la base de datos. (PUT User)

    // 4. OBTENER EL USUARIO PROPIETARIO (CON CAMPOS SENSIBLES SI APLICA)
    let ownerUser: User;
    try {
      const ownerUserResponse = await this.getUserUseCase.execute({
        id: ownerId,
        includeSensitiveFields: true, // si vuestro use case controla selects, déjalo en true
      });
      ownerUser = ownerUserResponse?.data;

      console.log("--------ownerUser", ownerUser, "--------")

    } catch (error) {
      this.logger.error(
        'CreateEkeyUseCase: error getting permission owner user',
        error?.message,
        error?.stack,
      );
      throw new NotFoundException('Permission owner user not found.');
    }


    // 2.VERIFICAR CREDENCIALES OMNILOCK SI YA TIENE CREDENCIALES, REUTILIZAR

    if (ownerUser?.omnilockUsername && ownerUser?.omnilockPassword) {
      const omnilockUsername = ownerUser.omnilockUsername;
      const omnilockPassword = ownerUser.omnilockPassword;

      console.log('--------omnilock credentials reused', { omnilockUsername }, { omnilockPassword }, '--------');

      // aquí continúas usando omnilockUsername/omnilockPassword
    } else {
      // 3) Generar credenciales para registro (ajusta la política de password a la vuestra)
      const omnilockUsername = `user-${ownerUser.id}`;
      const omnilockPassword = '123456'; // implementa o reemplaza por vuestro generador

      // 4) Registrar usuario en Omnilock (las credenciales clientId/token se autocompletan en el use case)
      try {
        await this.postOmnilockUserRegisterUseCase.execute({
          username: omnilockUsername,
          password: omnilockPassword,
        });
      } catch (error) {
        this.logger.error(
          'CreateEkeyUseCase: error registering Omnilock user',
          error?.message,
          error?.stack,
        );
        throw new UnprocessableEntityException('Failed to register Omnilock user.');
      }
      console.log('--------omnilock credentials created and saved', { omnilockUsername }, '--------');

      // 5) Persistir credenciales en BD (PUT User)
      try {
        await this.updateUserUseCase.execute({
          id: ownerUser.id,
          omnilockUsername,
          omnilockPassword,
        });
      } catch (error) {
        this.logger.error(
          'CreateEkeyUseCase: error updating user with Omnilock credentials',
          error?.message,
          error?.stack,
        );
        throw new UnprocessableEntityException(
          'Failed to persist Omnilock credentials in user.',
        );
      }

      console.log('--------omnilock credentials created and saved', { omnilockUsername }, '--------');

      // si quieres, refresca ownerUser aquí con getUserUseCase para seguir con datos actualizados
    }

    /* 
        // 1. Obtener el método con GetMethodUseCase incluyendo el permission (solo si hay methodId)
        if (methodId) {
          try {
            const methodResponse = await this.getMethodUseCase.execute({
              id: methodId,
              includeRelations: [METHOD_ENTITY_INCLUDE_ENUM.PERMISSION],
            });
            method = methodResponse.data;
    
            if (!method?.permission) {
              throw new NotFoundException('Method or permission not found.');
            }
    
            // 2. Obtener el permission con el owner incluido
            const permissionResponse = await this.getPermissionUseCase.execute({
              id: method.permission.id,
              includeRelations: [PERMISSION_ENTITY_INCLUDE_ENUM.USER_OWNER],
            });
            // permission = permissionResponse.data;
    
            if (!permission?.owner) {
              throw new NotFoundException('Permission owner not found.');
            }
    
            ownerUser = permission.owner;
    
            this.logger.info(
              'CreateEkeyUseCase',
              `Method ${methodId} found. Owner user ID: ${ownerUser.id}`,
            );
          } catch (error) {
            if (error instanceof NotFoundException) {
              throw error;
            }
            this.logger.error(
              'CreateEkeyUseCase',
              'Error getting method and permission owner',
              error,
            );
            throw new UnprocessableEntityException(
              'Failed to retrieve method or permission owner.',
            );
          }
        }
     */
    // Imprimir todos los valores con console.log
    // console.log('=== CreateEkeyUseCase - Response Data ===');
    // console.log('ok:', true);
    // console.log('hasEkeyMethodExtension:', hasEkeyMethodExtension);
    // console.log('settings:', extensionSettings);
    // console.log('methodId:', methodId);
    // console.log('method:', method);
    // console.log('permission:', permission);
    // console.log('ownerUser:', ownerUser);
    // console.log('rest:', rest);
    // console.log('==========================================');

    // TODO: Continuar con la lógica de creación de eKey
    // 2. Verificar/crear usuario de Omnilock
    // 3. Crear eKey en Omnilock
    // 4. Registrar la key en OSACCESS con CreateKeyUseCase

    return {
      extensionSettings,
      methodId,
      method,
      permission,

      ...rest,
      message: methodId
        ? 'EKey creation process initiated.'
        : 'Tenant has Ekey method extension enabled.',
    };
  }
}
