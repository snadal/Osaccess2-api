import { Injectable } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { ExecutionContext } from "@nestjs/common";
import { Reflector } from "@nestjs/core";

@Injectable()
export class ApiKeyAuthGuard extends AuthGuard('api-key') {
  

  canActivate(context: ExecutionContext) {
    // Optional: allow skipping if needed
    // const isApiKey = this.reflector.getAllAndOverride<boolean>('isApiKeyProtected', [
    //   context.getHandler(),
    //   context.getClass(),
    // ]);

    // if (!isApiKey) return false;

    return super.canActivate(context);
  }
}
