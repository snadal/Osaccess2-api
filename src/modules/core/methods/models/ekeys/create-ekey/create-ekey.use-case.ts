import {
    BadRequestException,
    Inject,
    Injectable,
    Scope,
    UnprocessableEntityException,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { CreateEKeyDto } from './create-ekey.dto';
import { GetExtensionSettingsUseCase } from 'src/modules/core/extension-settings/use-cases/get-extension-settings/get-extension-settings.use-case';
import { EXTENSION_SETTINGS_ENTITY_FIELDS_ENUM } from 'src/lib/constants/entity-enum.constant';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

@Injectable({ scope: Scope.REQUEST })
export class CreateEkeyUseCase {
    constructor(
        @Inject(REQUEST) private readonly request: Request,
        private readonly getExtensionSettingsUseCase: GetExtensionSettingsUseCase,
        private readonly logger: ConsoleLoggerService,
    ) { }

    async execute(createEKeyDto: CreateEKeyDto): Promise<any> {
        const { methodId, ...rest } = createEKeyDto;

        const tenantId =
            (this.request as any)?.tenant?.id ?? (this.request as any)?.tenantId;

        if (!tenantId) {
            throw new BadRequestException('Tenant Id not found in request context.');
        }

        let settings: any = null;

        try {
            const response = await this.getExtensionSettingsUseCase.execute({
                id: tenantId,
                fields: [EXTENSION_SETTINGS_ENTITY_FIELDS_ENUM.HAS_EKEY_METHOD_EXTENSION]
            });

            settings = response?.data;
        } catch (error) {
            this.logger.error(
                'CreateEkeyUseCase',
                'Error getting extension settings',
                error,
            );
            throw new UnprocessableEntityException('Failed to retrieve extension settings for tenant.');
        }

        if (!settings) {
            throw new UnprocessableEntityException('Extension settings not found for tenant.');
        }

        try {
            const hasEkeyMethodExtension = settings.hasEkeyMethodExtension === true;

            if (!hasEkeyMethodExtension) {
                throw new UnprocessableEntityException('Tenant does not have Ekey method extension enabled.');
            }

            // Si solo se está validando la extensión (sin methodId), retornar resultado de validación
            if (!methodId) {
                return {
                    ok: true,
                    hasEkeyMethodExtension: true,
                    settings,
                    message: 'Tenant has Ekey method extension enabled.',
                };
            }
        } catch (error) {
            this.logger.error(
                'CreateEkeyUseCase',
                'Error validating ekey method extension',
                error,
            );
            throw error;
        }

        // TODO: Implementar la lógica de creación de eKey
        // Según los comentarios del DTO:
        // 1. Obtener el método con GetMethodUseCase
        // 2. Verificar/crear usuario de Omnilock
        // 3. Crear eKey en Omnilock
        // 4. Registrar la key en OSACCESS con CreateKeyUseCase

        return {
            ok: true,
            methodId,
            ...rest,
            message: 'EKey creation process initiated.',
        };
    }
}
