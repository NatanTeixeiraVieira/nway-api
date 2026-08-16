import { TokenPayload } from '@/shared/infra/auth/types/token-payload';
import { JwtService } from '@nestjs/jwt';

export function verifyTokenAgainstKeys(
  jwtService: JwtService,
  token: string,
  publicKeys: string[],
): TokenPayload | null {
  for (const publicKey of publicKeys) {
    try {
      return jwtService.verify<TokenPayload>(token, { publicKey });
    } catch {
      continue;
    }
  }

  return null;
}
