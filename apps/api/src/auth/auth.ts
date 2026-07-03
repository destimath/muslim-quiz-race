import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
  createParamDecorator,
} from "@nestjs/common";
import * as jwt from "jsonwebtoken";
import { PrismaService } from "../prisma/prisma.service";
import { DEFAULT_AVATAR } from "@mqr/shared";

export interface AuthUser {
  id: string;
  email?: string;
  name?: string;
}

/**
 * Verifies the Supabase access token (HS256, SUPABASE_JWT_SECRET) and
 * upserts the local User row on first sight, so there is no separate
 * "register" endpoint.
 */
@Injectable()
export class SupabaseJwtGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();
    const header: string | undefined = req.headers["authorization"];
    const token = header?.startsWith("Bearer ") ? header.slice(7) : undefined;
    if (!token) throw new UnauthorizedException("Missing bearer token");

    const secret = process.env.SUPABASE_JWT_SECRET;
    if (!secret) throw new UnauthorizedException("Auth not configured");

    let payload: jwt.JwtPayload;
    try {
      payload = jwt.verify(token, secret, {
        algorithms: ["HS256"],
      }) as jwt.JwtPayload;
    } catch {
      throw new UnauthorizedException("Invalid token");
    }
    if (!payload.sub) throw new UnauthorizedException("Invalid token");

    const meta = (payload as Record<string, any>).user_metadata ?? {};
    const user: AuthUser = {
      id: payload.sub,
      email: (payload as Record<string, any>).email,
      name: meta.full_name ?? meta.name,
    };

    await this.prisma.user.upsert({
      where: { id: user.id },
      create: {
        id: user.id,
        email: user.email,
        username: sanitizeUsername(user.name ?? user.email ?? "Santri"),
        avatarKey: DEFAULT_AVATAR,
      },
      update: {},
    });

    req.user = user;
    return true;
  }
}

/** Kid-safe display name: first word only, max 16 chars */
export function sanitizeUsername(raw: string): string {
  const first = raw.split(/[@\s]+/)[0] || "Santri";
  return first.slice(0, 16);
}

export const CurrentUser = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): AuthUser =>
    ctx.switchToHttp().getRequest().user
);
