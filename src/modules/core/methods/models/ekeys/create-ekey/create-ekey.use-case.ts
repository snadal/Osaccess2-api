import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import axios from 'axios';
import { Request } from 'express';
import {
  EXTENSION_SETTINGS_ENTITY_FIELDS_ENUM,
  LOCK_SLOT_ENTITY_INCLUDE_ENUM,
  METHOD_ENTITY_INCLUDE_ENUM,
  PERMISSION_ENTITY_INCLUDE_ENUM,
} from 'src/lib/constants/entity-enum.constant';
import { ExtensionSettings } from 'src/modules/core/extension-settings/entities/extension-settings.entity';
import { GetExtensionSettingsUseCase } from 'src/modules/core/extension-settings/use-cases/get-extension-settings/get-extension-settings.use-case';
import { GetMethodUseCase } from 'src/modules/core/methods/use-cases/get-method/get-method.use-case';
import { GetPermissionUseCase } from 'src/modules/core/permissions/use-cases/get-permission/get-permission.use-case';
import { ListLockSlotsUseCase } from 'src/modules/core/lock-slots/use-cases/list-lock-slots/list-lock-slots.use-case';
import { LockSlot } from 'src/modules/core/lock-slots/entities/lock-slot.entity';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

import { CreateEKeyDto } from './create-ekey.dto';
import { Method } from '../../../entities/method.entity';
import { User } from 'src/modules/core/users/entities/user.entity';
import { GetUserUseCase } from 'src/modules/core/users/use-cases/get-user/get-user.use-case';
import { PostOmnilockUserRegisterUseCase } from 'src/modules/integrations/omnilock/user/commands/post-omnilock-user-register/post-omnilock-user-register.use-case';
import { PutOmnilockKeySendUseCase } from 'src/modules/integrations/omnilock/key/commands/put-omnilock-key-send/put-omnilock-key-send.use-case';
import { UpdateUserUseCase } from 'src/modules/core/users/use-cases/update-user/update-user.use-case';
import { GetOmnilockSigninTokenUseCase } from 'src/modules/integrations/omnilock/signin/queries/get-omnilock-signin-token/get-omnilock-signin-token.use-case';
import { GetOmnilockCredentialsUseCase } from 'src/modules/integrations/omnilock/manager/get-omnilock-credentials/get-omnilock-credentials.use-case';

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
    private readonly listLockSlotsUseCase: ListLockSlotsUseCase,
    private readonly putOmnilockKeySendUseCase: PutOmnilockKeySendUseCase,
    private readonly getOmnilockSigninTokenUseCase: GetOmnilockSigninTokenUseCase,
    private readonly getOmnilockCredentialsUseCase: GetOmnilockCredentialsUseCase,
    // private readonly getLockUseCase: GetLockUseCase,

    private readonly logger: ConsoleLoggerService,
  ) { }

  async execute(createEKeyDto: CreateEKeyDto): Promise<any> {
    console.log(createEKeyDto, '---- create -- ')


    const { methodId, ...rest } = createEKeyDto;

    //OBTENER EL TENANT DESDE REQUEST
    // const tenantId = (this.request as any)?.tenant?.id;
    const tenant = (this.request as any)?.tenant || (this.request as any)?.tenant?.id
    if (!tenant) {
      throw new BadRequestException('Tenant Id not found in request context.');
    }

    console.log("--------tenant", tenant, "--------")


    //VALIDAR QUE TIENE EKEY
    let extensionSettings: ExtensionSettings = null;

    try {
      const responseExtensionSettings = await this.getExtensionSettingsUseCase.execute({
        id: tenant.id,
        fields: [
          EXTENSION_SETTINGS_ENTITY_FIELDS_ENUM.HAS_EKEY_METHOD_EXTENSION,
        ],
      });

      extensionSettings = responseExtensionSettings?.data;

      console.log("--------extensionSettings", extensionSettings, "--------")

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

    let permission = method?.permission;
    console.log("--------permission", permission, "--------")

    if (!permission?.id) {
      throw new NotFoundException('Method or permission not found.');
    }

    // Obtener el permission con spaces y subSpaces incluidos para poder obtener los LockSlots
    try {
      const permissionResponse = await this.getPermissionUseCase.execute({
        id: permission.id,
        includeRelations: [
          PERMISSION_ENTITY_INCLUDE_ENUM.SPACES,
          PERMISSION_ENTITY_INCLUDE_ENUM.SUB_SPACES,
        ],
      });
      permission = permissionResponse?.data;
    } catch (error) {
      this.logger.error('Error getting permission with spaces and subSpaces', error);
      throw new UnprocessableEntityException('Failed to retrieve permission with infrastructure.');
    }
    // obtener el ownerId del permission o dueño del permission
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

    let omnilockUsername: string;
    let omnilockPassword: string;

    if (ownerUser?.omnilockUsername && ownerUser?.omnilockPassword) {
      omnilockUsername = ownerUser.omnilockUsername;
      omnilockPassword = ownerUser.omnilockPassword;

      console.log('--------omnilock credentials reused', { omnilockUsername }, { omnilockPassword }, '--------');

      // aquí continúas usando omnilockUsername/omnilockPassword
    } else {
      // 3) Generar credenciales para registro (ajusta la política de password a la vuestra)
      omnilockUsername = `user-${ownerUser.id}`;
      omnilockPassword = '123456'; // implementa o reemplaza por vuestro generador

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

    // OBTENER LOS LOCKSLOTS Y SUS LOCKS PARA EXTRAER LOS EXTERNAL ID (lockIds de Omnilock)

    let lockSlots: LockSlot[] = [];


    try {
      const lockSlotResponse = await this.listLockSlotsUseCase.execute({
        spaceIds: permission.spaces?.map(space => space.id) || [],
        subSpaceIds: permission.subSpaces?.map(subSpace => subSpace.id) || [],
        includeRelations: [LOCK_SLOT_ENTITY_INCLUDE_ENUM.LOCK],
        limit: 1000, // Obtener todos los LockSlots
      });
      lockSlots = lockSlotResponse.data;
      console.log('--------lockSlots', lockSlots, '--------');


      // Filtrar solo los LockSlots que tienen un Lock asociado
      const lockSlotsWithLock = lockSlots.filter(lockSlot => lockSlot.lock !== null);

      // Extraer los externalId de los Locks (estos son los lockIds de Omnilock)
      let externalIds: string[] = [];
      try {
        externalIds = lockSlotsWithLock
          .map(lockSlot => lockSlot.lock?.externalId)
          .filter((externalId): externalId is string => externalId !== null && externalId !== undefined);
      } catch (error) {
        this.logger.error('CreateEkeyUseCase: error getting externalIds', error?.message, error?.stack);
        throw new UnprocessableEntityException('Failed to get externalIds.');
      }

      // VALIDAR QUE LOS LOCKSLOTS TENGAN LOCK | EXTERNAL ID
      if (lockSlotsWithLock.length === 0 || externalIds.length === 0) {
        throw new UnprocessableEntityException('No locks found for the permission. At least one lock is required to create an eKey.');
      }

      console.log('--------lockSlots found', lockSlots.length, '--------');
      console.log('--------lockSlotsWithLock', lockSlotsWithLock.length, '--------');
      console.log('--------lockExternalIds (Omnilock lockIds)', externalIds, '--------');

      // ENVIAR EKEY AL USUARIO USANDO EL TOKEN MASTER DEL TENANT
      // 6. LOGUEARSE EN OMNILOCK CON EL USERNAME Y PASSWORD DEL USUARIO
      const tenantOmnilockServiceUrl = tenant.omnilockServiceUrl;

      if (!tenantOmnilockServiceUrl) {
        throw new BadRequestException(
          'Omnilock service URL not found in tenant.',
        );
      }

      // Obtener credenciales de Omnilock del tenant master
      let omnilockCredentials: any;
      try {
        omnilockCredentials = await this.getOmnilockCredentialsUseCase.execute({
          doLogin: false, // Solo obtener clientId y clientSecret, no el token
        });

        if (!omnilockCredentials?.clientId || !omnilockCredentials?.clientSecret) {
          throw new BadRequestException(
            'Failed to retrieve Omnilock credentials (clientId/clientSecret).',
          );
        }
      } catch (error) {
        this.logger.error(
          'CreateEkeyUseCase: error getting Omnilock credentials',
          error?.message,
          error?.stack,
        );
        throw new BadRequestException(
          `Error al obtener credenciales de Omnilock: ${error?.message || 'Unknown error'}`,
        );
      }

      let signinResponse: any;
      try {
        const signinResponseWrapper = await this.getOmnilockSigninTokenUseCase.execute({
          omnilockServiceUrl: tenantOmnilockServiceUrl,
          clientId: omnilockCredentials.clientId,
          clientSecret: omnilockCredentials.clientSecret,
          username: omnilockUsername,
          password: omnilockPassword,
        });
        // El use case retorna { data: response.data }, donde response.data es el objeto de Omnilock
        // que contiene { access_token: "...", errcode: ..., errmsg: "..." }
        signinResponse = signinResponseWrapper.data;
        console.log("--------signinResponse", signinResponse, "--------")
      } catch (error) {
        this.logger.error(
          'CreateEkeyUseCase: error logging in to Omnilock',
          error?.message,
          error?.stack,
        );
        throw new BadRequestException(
          `Error al autenticarse en Omnilock: ${error?.message || 'Unknown error'}`,
        );
      }

      // Validar la respuesta: signinResponse ahora es el objeto directo de Omnilock
      // Estructura: { access_token: "...", errcode: ..., errmsg: "..." }
      if (
        !signinResponse?.access_token ||
        signinResponse.errcode !== undefined
      ) {
        throw new BadRequestException(
          signinResponse?.errmsg ||
          'Error al obtener el token de autenticación de Omnilock.',
        );
      }

      // Extraer el token de acceso
      const guestAccessToken = signinResponse.access_token;
      console.log("--------guestAccessToken", guestAccessToken, "--------")

      // ===========================================================================================================


      // ===========================================================================================================

      // Hacer llamada GET /key/list/ usando el token del usuario (guestAccessToken)
      // Nota: Según la documentación, se usa el token del usuario, no el del master
      let userKeyList: any = null;
      try {
        const keyListUrl = `${tenantOmnilockServiceUrl}/api/key/list?clientId=${omnilockCredentials.clientId}&token=${guestAccessToken}`;

        this.logger.info(
          'CreateEkeyUseCase: Fetching key list from Omnilock',
          `URL: ${keyListUrl.replace(/token=[^&]+/, 'token=***')}`,
        );

        const keyListResponse = await axios.get(keyListUrl, {
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
        });

        userKeyList = keyListResponse.data;
        console.log('--------userKeyList from Omnilock', userKeyList, '--------');

        this.logger.info(
          'CreateEkeyUseCase: Key list retrieved successfully',
          `Found ${userKeyList?.list?.length || 0} keys`,
        );
      } catch (error) {
        this.logger.error(
          'CreateEkeyUseCase: error fetching key list from Omnilock',
          error?.message,
          error?.stack,
        );
        // No lanzamos excepción aquí, solo logueamos el error
        // La creación de eKeys puede continuar aunque falle el listado
        console.log('--------error fetching key list', error?.response?.data || error?.message, '--------');
      }

      // ===========================================================================================================


      // aqui  crear algo rapido apra hacer una llamada key list get /key/list
      // List all user's eKeys




      // Response Content Type 
      // application/json
      // Parameters

      // clientId	
      // (required)
      // Client ID for API requests

      // query	string
      // token	(required)
      // User access token for API requests
      // hardcodeado todo

      // mejons el token  y el cliendId de omnilock para hacer la llamada key list get /key/list/

      // try {
      //   signinResponse = await this.getOmnilockSigninTokenUseCase.execute({
      //     omnilockServiceUrl: tenantOmnilockServiceUrl,
      //     clientId: omnilockCredentials.clientId,
      //     clientSecret: omnilockCredentials.clientSecret,
      //     username: user.omnilockUsername,
      //     password: user.omnilockPassword,
      // 
      // } catch (error) {
      //   this.logger.error(
      //     'POST /lock-slots/remote-opening',
      //     `Error al hacer login en Omnilock: ${error.message}`,
      //     error.stack,
      //   );
      //   throw new BadRequestException(
      //     `Error al autenticarse en Omnilock: ${error.message}`,
      //   );
      // }

      // if (
      //   !signinResponse?.data?.access_token ||
      //   signinResponse.data.errcode !== undefined
      // ) {
      //   throw new BadRequestException(
      //     signinResponse.data?.errmsg ||
      //     'Error al obtener el token de autenticación de Omnilock.',
      //   );
      // }

      // const guestAccessToken = signinResponse.data.access_token;


      // ENVIAR EKEY AL USUARIO USANDO EL TOKEN MASTER DEL TENANT
      // El use case PutOmnilockKeySendUseCase automáticamente obtiene el token master si no se proporciona
      /* 
            // Obtener fechas de validez del método
            const startDate = method.validFrom
              ? Math.floor(new Date(method.validFrom).getTime() / 1000)
              : Math.floor(Date.now() / 1000); // Si no hay fecha, usar ahora
            const endDate = method.validTo
              ? Math.floor(new Date(method.validTo).getTime() / 1000)
              : Math.floor(Date.now() / 1000) + 86400 * 365; // Si no hay fecha, usar 1 año desde ahora
      
            const eKeyResults: Array<{ lockId: string; keyId?: number; error?: string }> = [];
      
            // Enviar eKey para cada lock (externalId)
            for (const externalId of externalIds) {
              try {
                const lockIdNumber = parseInt(externalId, 10);
                if (isNaN(lockIdNumber)) {
                  this.logger.warn(
                    'CreateEkeyUseCase: Invalid lock externalId',
                    `Cannot convert externalId "${externalId}" to number`,
                  );
                  eKeyResults.push({
                    lockId: externalId,
                    error: `Invalid lock externalId: ${externalId}`,
                  });
                  continue;
                }
      
                this.logger.info(
                  'CreateEkeyUseCase: Sending eKey to Omnilock',
                  `Lock ID: ${lockIdNumber}, User: ${omnilockUsername}`,
                );
      
                const keySendResult = await this.putOmnilockKeySendUseCase.execute({
                  ID: lockIdNumber,
                  user: omnilockUsername,
                  startDate,
                  endDate,
                  // Opcional: puedes agregar más parámetros si los necesitas
                  // keyName: `EKey for ${method.name || 'Method'}`,
                  // remote: true,
                  // keyRight: true,
                });
      
                const keyId = keySendResult?.data?.keyId || keySendResult?.keyId;
                eKeyResults.push({
                  lockId: externalId,
                  keyId,
                });
      
                this.logger.info(
                  'CreateEkeyUseCase: eKey sent successfully',
                  `Lock ID: ${lockIdNumber}, Key ID: ${keyId}`,
                );
              } catch (error) {
                this.logger.error(
                  'CreateEkeyUseCase: error sending eKey to Omnilock',
                  error?.message,
                  error?.stack,
                );
                eKeyResults.push({
                  lockId: externalId,
                  error: error?.message || 'Unknown error sending eKey',
                });
              }
            }
      
            // Validar que al menos una eKey se haya enviado correctamente
            const successfulKeys = eKeyResults.filter(result => result.keyId);
            if (successfulKeys.length === 0) {
              throw new UnprocessableEntityException(
                'Failed to send eKeys to Omnilock for all locks. Please check the logs for details.',
              );
            }
      
            console.log('--------eKey results', eKeyResults, '--------');
       */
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
        externalIds, // lockIds de Omnilock (externalId de los Locks)
        // eKeyResults, // Resultados del envío de eKeys a Omnilock
        omnilockUsername, // Username de Omnilock del usuario destino
        ...rest,
        message: methodId
        // ? `EKey creation process completed. ${successfulKeys.length} of ${externalIds.length} eKeys sent successfully.`
        // : 'Tenant has Ekey method extension enabled.',
      };
    } catch (error) {
      this.logger.error('CreateEkeyUseCase: error creating eKey', error?.message, error?.stack);
      throw new UnprocessableEntityException('Failed to create eKey.');
    }
  }
}