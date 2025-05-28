import {
    Injectable,
    CanActivate,
    ExecutionContext,
    UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { IS_API_KEY_PROTECTED } from '../decorators/api-key.decorator';
import { CustomRequest } from '../dtos/custom-request.interface';
import { JwtAuthGuard } from './jwt-auth.guard';
import { ApiKeyAuthGuard } from './api-key-auth.guard';


@Injectable()
export class ApiKeyOrJwtGuard implements CanActivate {
    constructor(
        private reflector: Reflector,
        private jwtAuthGuard: JwtAuthGuard,
        private apiKeyGuard: ApiKeyAuthGuard
    ) { }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest<CustomRequest>();
        const isApiKeyRoute = this.reflector.getAllAndOverride<boolean>(
            IS_API_KEY_PROTECTED,
            [context.getHandler(), context.getClass()],
        );

        // If the endpoint supports API key:
        if (isApiKeyRoute) {
            const apiKeyOk = await this.tryGuard(this.apiKeyGuard, context);
            if (apiKeyOk) {
                request.skipRolesGuard = true; // ✅ Skip roles for API key
                return true;
            }

            // Fallback to JWT
            const jwtOk = await this.tryGuard(this.jwtAuthGuard, context);
            if (jwtOk) {
                return true; // ✅ Roles will apply later
            }

            // Neither worked
            throw new UnauthorizedException('API key or JWT required');
        }

        // Regular endpoint — require JWT only
        const jwtOk = await this.tryGuard(this.jwtAuthGuard, context);
        if (!jwtOk) {
            throw new UnauthorizedException('JWT required');
        }

        return true;
    }

    private async tryGuard(guard: any, context: ExecutionContext): Promise<boolean> {
        try {
            const result = guard.canActivate(context);
            return result instanceof Promise ? await result : result;
        } catch {
            return false;
        }
    }
}
