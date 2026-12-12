import { CanActivate, ExecutionContext, Injectable, SetMetadata, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthService, AuthUser } from './auth.service';
export const Roles = (...roles:AuthUser['role'][]) => SetMetadata('roles',roles);
export const SESSION_COOKIE='hackstage_session';
@Injectable()
export class AuthGuard implements CanActivate {
 constructor(private readonly auth:AuthService,private readonly reflector:Reflector) {}
 async canActivate(ctx:ExecutionContext) {
  const req=ctx.switchToHttp().getRequest(); req.user=await this.auth.authenticate(req.cookies?.[SESSION_COOKIE]);
  const roles=this.reflector.getAllAndOverride<AuthUser['role'][]>('roles',[ctx.getHandler(),ctx.getClass()]);
  if(roles&&!roles.includes(req.user.role)) throw new ForbiddenException(); return true;
 }
}
