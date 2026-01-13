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
import { Key } from 'src/modules/core/keys/entities/key.entity';
import { ExecuteLockSlotRemoteOpeningUseCase } from 'src/modules/core/lock-slots/models/execute-lock-slot-remote-opening/execute-lock-slot-remote-opening.use-case';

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
    private readonly executeLockSlotRemoteOpeningUseCase: ExecuteLockSlotRemoteOpeningUseCase,
    private readonly putOmnilockKeySendUseCase: PutOmnilockKeySendUseCase,
    private readonly getOmnilockSigninTokenUseCase: GetOmnilockSigninTokenUseCase,
    private readonly getOmnilockCredentialsUseCase: GetOmnilockCredentialsUseCase,
    private readonly logger: ConsoleLoggerService,
  ) { }

  async execute(createEKeyDto: CreateEKeyDto): Promise<any> {
    console.log(createEKeyDto, '---- create -- ')


    const { methodId } = createEKeyDto;

    //OBTENER EL TENANT DESDE REQUEST

    const tenant = this.request.tenant

    if (!tenant) {
      throw new BadRequestException('Tenant not found');
    }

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

    } catch (error) {
      this.logger.error('Extension settings  has note Ekey method ', error);
      throw new UnprocessableEntityException(
        'Extension settings not found for tenant..',
      );
    }

    // VALIDAR METHOD ID dto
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

    } catch (error) {
      this.logger.error('Error getting method', error);
      throw new UnprocessableEntityException('Failed to retrieve method.');
    }

    // VALIDAR PERMISSION
    let masterPermission = method?.permission;
    console.log("--------permission", masterPermission, "--------")

    if (!masterPermission?.id) {
      throw new NotFoundException('Permission not found.');
    }

    // Obtener el permission con spaces y subSpaces incluidos para poder obtener los LockSlots
    try {
      const masterPermissionResponse = await this.getPermissionUseCase.execute({
        id: masterPermission.id,
        includeRelations: [
          PERMISSION_ENTITY_INCLUDE_ENUM.SPACES,
          PERMISSION_ENTITY_INCLUDE_ENUM.SUB_SPACES,
        ],
      });
      masterPermission = masterPermissionResponse?.data;
      console.log("master Permision", masterPermission)
    } catch (error) {
      this.logger.error('Error getting permission with spaces and subSpaces', error);
      throw new UnprocessableEntityException('Failed to retrieve permission with infrastructure.');
    }
    // obtener el ownerId del permission o dueño del permission
    const masterPermissionId = masterPermission?.ownerId;

    console.log("--------master", masterPermissionId, "--------")
    if (!masterPermissionId) {
      throw new NotFoundException('Permission ownerId not found.');
    }

    // Verificamos si el usuario del paso 2, tiene omnilock Username y Password, 
    // si tiene lo reutilizamos (usuario de omnilock), si no tiene, crear un usuario nuevo en omnilock y guardamos las credenciales en la base de datos. (PUT User)

    // 4. OBTENER EL USUARIO PROPIETARIO (CON CAMPOS SENSIBLES SI APLICA)
    let masterUser: User;
    try {
      const masterUserResponse = await this.getUserUseCase.execute({
        id: masterPermissionId,
        includeSensitiveFields: true, // si vuestro use case controla selects, déjalo en true
      });
      masterUser = masterUserResponse?.data;

      console.log("--------masterUser", masterUser, "--------")

    } catch (error) {
      this.logger.error(
        'CreateEkeyUseCase: error getting permission master user',
        error?.message,
        error?.stack,
      );
      throw new NotFoundException('Permission master user not found.');
    }


    // 2.VERIFICAR CREDENCIALES OMNILOCK SI YA TIENE CREDENCIALES, REUTILIZAR

    let receiverOmnilockUsername: string;
    let receiverOmnilockPassword: string;

    if (masterUser?.omnilockUsername && masterUser?.omnilockPassword) {
      receiverOmnilockUsername = masterUser.omnilockUsername;
      receiverOmnilockPassword = masterUser.omnilockPassword;

      console.log('--------omnilock credentials reused', { receiverOmnilockUsername }, { receiverOmnilockPassword }, '--------');

      // aquí continúas usando omnilockUsername/omnilockPassword
    } else {
      // 3) Generar credenciales para registro (ajusta la política de password a la vuestra)

      // ===========================================================================================================
      // GENERAR CREDENCIALES PARA REGISTRO EN OMNILOCK
      const generateOmnilockPassword = (): string =>
        Math.floor(Math.random() * 900000 + 100000).toString();

      // ===========================================================================================================
      receiverOmnilockUsername = `user-${masterUser.id}`;
      receiverOmnilockPassword = generateOmnilockPassword(); // generamos la contraseña

      console.log('--------omnilock credentials generated', { receiverOmnilockUsername }, { receiverOmnilockPassword }, '--------');

      // 4) Registrar usuario en Omnilock (las credenciales clientId/token se autocompletan en el use case)
      try {
        await this.postOmnilockUserRegisterUseCase.execute({
          username: receiverOmnilockUsername,
          password: receiverOmnilockPassword,
        });
      } catch (error) {
        this.logger.error(
          'CreateEkeyUseCase: error registering Omnilock user',
          error?.message,
          error?.stack,
        );
        throw new UnprocessableEntityException('Failed to register Omnilock user.');
      }
      console.log('--------omnilock credentials created and saved', { receiverOmnilockUsername, receiverOmnilockPassword }, '--------');

      // 5) Persistir credenciales en BD (PUT User)
      try {
        await this.updateUserUseCase.execute({
          id: masterUser.id,
          omnilockUsername: receiverOmnilockUsername,
          omnilockPassword: receiverOmnilockPassword,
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

      // si quieres, refresca masterUser aquí con getUserUseCase para seguir con datos actualizados
    }

    // OBTENER LOS LOCKSLOTS Y SUS LOCKS PARA EXTRAER LOS EXTERNAL ID (lockIds de Omnilock)

    let lockSlots: LockSlot[] = [];


    try {
      const lockSlotResponse = await this.listLockSlotsUseCase.execute({
        spaceIds: masterPermission.spaces?.map(space => space.id) || [],
        subSpaceIds: masterPermission.subSpaces?.map(subSpace => subSpace.id) || [],
        includeRelations: [LOCK_SLOT_ENTITY_INCLUDE_ENUM.LOCK],
      });
      lockSlots = lockSlotResponse.data;
      console.log('--------lockSlots', lockSlots, '--------');


      // Filtrar solo los LockSlots que tienen un Lock asociado
      const lockSlotsWithLock = lockSlots.filter(lockSlot => lockSlot.lock !== null);

      // Extraer los externalId de los Locks (estos son los lockIds de Omnilock)
      let externalIds: string[] = null;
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


      // ================================================================================================================
      // ENVIAR EKEY AL USUARIO USANDO EL TOKEN MASTER DEL TENANT
      // ================================================================================================================


      // 6. LOGUEARSE EN OMNILOCK CON EL USERNAME Y PASSWORD DEL USUARIO
      const tenantOmnilockServiceUrl = tenant.omnilockServiceUrl;

      if (!tenantOmnilockServiceUrl) {
        throw new BadRequestException(
          'Omnilock service URL not found in tenant.',
        );
      }

      // Obtener credenciales de Omnilock del tenant master
      let masterOmnilockCredentials: any;
      try {
        masterOmnilockCredentials = await this.getOmnilockCredentialsUseCase.execute({
          doLogin: false, // Solo obtener clientId y clientSecret, no el token

        });

        if (!masterOmnilockCredentials?.clientId || !masterOmnilockCredentials?.clientSecret) {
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

      // LOGIN DEL RECEIVER (usuario que recibirá la ekey)
      let signin: any;
      try {
        const signinResponse = await this.getOmnilockSigninTokenUseCase.execute({
          omnilockServiceUrl: tenantOmnilockServiceUrl,
          clientId: masterOmnilockCredentials.clientId,
          clientSecret: masterOmnilockCredentials.clientSecret,
          username: receiverOmnilockUsername,
          password: receiverOmnilockPassword,
        });
        // El use case retorna { data: response.data }, donde response.data es el objeto de Omnilock
        // que contiene { access_token: "...", errcode: ..., errmsg: "..." }
        signin = signinResponse.data;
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
        !signin?.access_token ||
        signin.errcode !== undefined
      ) {
        throw new BadRequestException(
          signin?.errmsg ||
          'Error al obtener el token de autenticación de Omnilock.',
        );
      }

      // Extraer el token de acceso
      const receiverAccessToken = signin.access_token;
      console.log("--------receiverAccessToken", receiverAccessToken, "--------")

      // ===========================================================================================================
      let sendKey: Key = null;

      // ===========================================================================================================

      // Obtener el access_token del master tenant para enviar la ekey
      let masterTenantToken: string;
      try {
        const masterCredentials = await this.getOmnilockCredentialsUseCase.execute({
          doLogin: true, // Obtener el access_token del master tenant
        });

        if (!masterCredentials?.access_token) {
          throw new BadRequestException(
            'Failed to retrieve master tenant access token for key send.',
          );
        }

        masterTenantToken = masterCredentials.access_token;
        console.log('--------masterTenantToken obtained for key send', '--------');
      } catch (error) {
        this.logger.error(
          'CreateEkeyUseCase: error getting master tenant token for key send',
          error?.message,
          error?.stack,
        );
        throw new BadRequestException(
          `Error al obtener el token master tenant para enviar la ekey: ${error?.message || 'Unknown error'}`,
        );
      }

      // Enviar ekey usando el nombre de usuario y el token master tenant - 
      // Iterar sobre todos los externalIds para enviar ekey a cada lock
      const ReceiverEkeyResults: any[] = [];
      const ReceiverFailedKeys: { externalId: string; error: string }[] = [];

      for (const externalId of externalIds) {
        try {
          const userKeySend = await this.putOmnilockKeySendUseCase.execute({
            clientId: masterOmnilockCredentials.clientId,
            token: masterTenantToken, // token master tenant (access_token)
            ID: parseInt(externalId), // ID del lock en Omnilock
            user: receiverOmnilockUsername, // nombre de usuario en Omnilock (receiver)
          });

          ReceiverEkeyResults.push({
            externalId,
            success: true,
            data: userKeySend,
          });

          console.log(`--------userKeySend from Omnilock for lockId ${externalId}`, userKeySend, '--------');
        } catch (error) {
          const errorMessage = error?.message || 'Unknown error';
          ReceiverFailedKeys.push({
            externalId,
            error: errorMessage,
          });

          this.logger.error(
            'CreateEkeyUseCase: error sending ekey to Omnilock',
            `Failed to send ekey for lockId ${externalId}: ${errorMessage}`,
            error?.stack,
          );

          console.log(`--------Error sending ekey to lockId ${externalId}`, errorMessage, '--------');
        }
      }

      // Validar que al menos una ekey se envió correctamente
      if (ReceiverEkeyResults.length === 0) {
        throw new UnprocessableEntityException(
          `Error al enviar las ekeys a Omnilock. Todas las operaciones fallaron. Errores: ${ReceiverFailedKeys.map(f => `${f.externalId}: ${f.error}`).join('; ')}`,
        );
      }

      // Si algunas fallaron, registrar warning pero continuar
      if (ReceiverFailedKeys.length > 0) {
        this.logger.warn(
          'CreateEkeyUseCase',
          `${ReceiverFailedKeys.length} de ${externalIds.length} ekeys fallaron al enviarse. ${ReceiverEkeyResults.length} enviadas exitosamente.`,
        );
      }

      console.log(`--------eKey send summary: ${ReceiverEkeyResults.length} successful, ${ReceiverFailedKeys.length} failed--------`);


      // ===========================================================================================================

      // // LOGUEARSE EN OMNILOCK CON EL USERNAME Y PASSWORD DEL USUARIO DESTINO PARA OBTENER KEY LIST
      // let userAccessToken: string = null;
      // try {
      //   const signinResponseUser = await this.getOmnilockSigninTokenUseCase.execute({
      //     omnilockServiceUrl: tenantOmnilockServiceUrl,
      //     clientId: omnilockCredentials.clientId,
      //     clientSecret: omnilockCredentials.clientSecret,
      //     username: omnilockUsername,
      //     password: omnilockPassword,
      //   });
      //   const signinResponse = signinResponseUser.data;
      //   console.log("--------signinResponseUser", signinResponseUser, "--------")
      //   console.log("--------signinResponse", signinResponse, "--------")

      //   // Validar la respuesta: signinResponse es el objeto directo de Omnilock
      //   // Estructura: { access_token: "...", errcode: ..., errmsg: "..." }
      //   if (
      //     !signinResponse?.access_token ||
      //     signinResponse.errcode !== undefined
      //   ) {
      //     throw new BadRequestException(
      //       signinResponse?.errmsg ||
      //       'Error al obtener el token de autenticación de Omnilock para el usuario.',
      //     );
      //   }

      //   userAccessToken = guestAccessToken.access_token;
      //   console.log("--------userAccessToken for key list", userAccessToken, "--------")
      // } catch (error) {
      //   this.logger.error(
      //     'CreateEkeyUseCase: error logging in to Omnilock for key list',
      //     error?.message,
      //     error?.stack,
      //   );
      //   throw new BadRequestException(
      //     `Error al autenticarse en Omnilock: ${error?.message || 'Unknown error'}`,
      //   );
      // }

      // ===========================================================================================================

      // Hacer llamada GET /key/list/ usando el token del usuario (userAccessToken)
      // Nota: Según la documentación, se usa el token del usuario, no el del master

      let userKeyList: any = null;
      try {
        const keyListUrl = `${tenantOmnilockServiceUrl}/api/key/list?clientId=${masterOmnilockCredentials.clientId}&token=${receiverAccessToken}`;

        this.logger.info(
          'CreateEkeyUseCase: Fetching key list from Omnilock',
          `URL: ${keyListUrl.replace(/token=[^&]+/, 'token=***')}`,
        );

        const keyListResponse = await axios.get(keyListUrl, {
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          timeout: 30000, // 30 segundos de timeout para evitar socket hang up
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

      // ===========================================================================================================
      // EJECUTAR REMOTE OPENING PARA CADA LOCK SLOT
      // LOGUEARSE EN OMNILOCK CON EL USERNAME Y PASSWORD DEL USUARIO DESTINO PARA REMOTE OPENING
      // =======================
      // 1. EXTRAER lockId DESDE key/list
      // =======================

      const lockIds: number[] =
        (userKeyList?.list ?? [])
          .map((k: any) => k?.lockId)
          .filter((id: any): id is number => typeof id === 'number' && Number.isFinite(id));

      if (lockIds.length === 0) {
        throw new UnprocessableEntityException(
          'No lockId found in Omnilock key list. Remote opening not possible.',
        );
      }

      console.log('--------lockIds from key list', lockIds, '--------');

      // =======================
      // 2. CREAR MAPA DE externalId (lockId de Omnilock) -> LockSlot.id
      // =======================
      // El lockId de Omnilock corresponde al externalId del Lock en nuestra BD
      // Necesitamos encontrar el LockSlot que tiene un Lock con ese externalId
      const lockSlotMapByExternalId = new Map<string, LockSlot>();
      lockSlotsWithLock.forEach(lockSlot => {
        if (lockSlot.lock?.externalId) {
          // El externalId puede ser string o number, normalizamos a string para el mapa
          lockSlotMapByExternalId.set(String(lockSlot.lock.externalId), lockSlot);
        }
      });

      console.log('--------lockSlotMapByExternalId size', lockSlotMapByExternalId.size, '--------');

      // =======================
      // 3. EJECUTAR REMOTE OPENING POR CADA LOCK
      // =======================
      for (const lockId of lockIds) {
        // Buscar el LockSlot que tiene un Lock con este externalId (lockId de Omnilock)
        const lockSlot = lockSlotMapByExternalId.get(String(lockId));

        if (!lockSlot) {
          this.logger.warn(
            'CreateEkeyUseCase',
            `No se encontró LockSlot para el lockId de Omnilock ${lockId}. Saltando remote opening.`,
          );
          console.log(`--------Warning: No LockSlot found for Omnilock lockId ${lockId}--------`);
          continue;
        }

        console.log(`--------Executing remote opening for LockSlot id: ${lockSlot.id}, Omnilock lockId: ${lockId}--------`);

        await this.executeLockSlotRemoteOpeningUseCase.execute({
          id: lockSlot.id, // Usar el id del LockSlot, no el lockId de Omnilock
          omnilockUsername: receiverOmnilockUsername,
          omnilockPassword: receiverOmnilockPassword,
        });

        console.log('--------Remote Opening executed for user', receiverOmnilockUsername, '--------');
      }


      return {
        extensionSettings,
        methodId,
        method,
        permission: masterPermission,
        externalIds, // lockIds de Omnilock (externalId de los Locks)
        ReceiverEkeyResults, // Resultados del envío de eKeys a Omnilock
        ReceiverFailedKeys: ReceiverFailedKeys.length > 0 ? ReceiverFailedKeys : undefined, // Solo incluir si hay fallos
        receiverOmnilockUsername, // Username de Omnilock del usuario receptor (masterUser)
        message: `EKey creation process completed. ${ReceiverEkeyResults.length} of ${externalIds.length} eKeys sent successfully.${ReceiverFailedKeys.length > 0 ? ` ${ReceiverFailedKeys.length} failed.` : ''}`,
      };
    } catch (error) {
      this.logger.error('CreateEkeyUseCase: error creating eKey', error?.message, error?.stack);
      throw new UnprocessableEntityException('Failed to create eKey.');
    }
  }
  // ===========================================================================================================

  /*
 
  - La Ekey origin se crear al inicializar una cerradura en la cuenta master
  - De alli  de alli el master puede hacer key send a otro usuario para permitir usarlar, 
  - Key send no es una transferencia. 
 
  */

  /*
   * receiverOmnilockUsername: Username de Omnilock del usuario receptor (masterUser)
   * receiverOmnilockPassword: Password de Omnilock del usuario receptor (masterUser)
   * ReceiverEkeyResults: Resultados del envío de eKeys a Omnilock
   * ReceiverFailedKeys: Errores del envío de eKeys a Omnilock
   * 
   * masterOmnilockCredentials: Credenciales de Omnilock del tenant master
   * masterPermission: Permission del tenant master
   * externalIds: ExternalIds de los Locks
   * lockSlotsWithLock: LockSlots con Locks
   * lockSlotMapByExternalId: Mapa de ExternalIds de los Locks a LockSlots
   * lockIds: LockIds de los Locks
   * message: Mensaje de éxito o error
   */

  // ===========================================================================================================

}
