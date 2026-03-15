import { CheckEmailUseCase } from '@/core/establishment/collaborator/application/usecases/check-email/check-email.usecase';
import { CollaboratorLoginUseCase } from '@/core/establishment/collaborator/application/usecases/login/collaborator-login.usecase';
import { CollaboratorRefreshTokenUseCase } from '@/core/establishment/collaborator/application/usecases/refresh/collaborator-refresh-token.usecase';
import { CollaboratorCheckEmailDocResponse } from '@/core/establishment/collaborator/infra/decorators/collaborator-check-email-doc-response.decorator';
import { CollaboratorLoginDocResponse } from '@/core/establishment/collaborator/infra/decorators/collaborator-login-doc-response.decorator';
import { CollaboratorRefreshTokenDocResponse } from '@/core/establishment/collaborator/infra/decorators/collaborator-refresh-token-doc-response.decorator';
import { CheckEmailDto } from '@/core/establishment/collaborator/infra/dtos/check-email.dto';
import { LoginDto } from '@/core/establishment/collaborator/infra/dtos/login.dto';
import { CookiesConstants } from '@/shared/application/auth/constants/cookies';
import { Public } from '@/shared/infra/auth/decorators/authentication.decorator';
import { Controller } from '@/shared/infra/decorators/http/controller.decorator';
import { Body, HttpCode, HttpStatus, Post, Req } from '@nestjs/common';
import { FastifyRequest } from 'fastify';

@Controller('collaborator')
export class CollaboratorController {
  constructor(
    private readonly checkEmailUseCase: CheckEmailUseCase,
    private readonly collaboratorLoginUseCase: CollaboratorLoginUseCase,
    private readonly collaboratorRefreshTokenUseCase: CollaboratorRefreshTokenUseCase,
  ) {}

  @CollaboratorCheckEmailDocResponse()
  @HttpCode(HttpStatus.OK)
  @Public()
  @Post('/check-email')
  async checkEmail(@Body() checkEmailDto: CheckEmailDto): Promise<void> {
    await this.checkEmailUseCase.execute(checkEmailDto);
  }

  @CollaboratorLoginDocResponse()
  @HttpCode(HttpStatus.OK)
  @Public()
  @Post('/login')
  async login(@Body() loginDto: LoginDto): Promise<void> {
    return await this.collaboratorLoginUseCase.execute(loginDto);
  }

  @CollaboratorRefreshTokenDocResponse()
  @HttpCode(HttpStatus.OK)
  @Public()
  @Post('/refresh')
  async refreshToken(@Req() req: FastifyRequest): Promise<void> {
    return await this.collaboratorRefreshTokenUseCase.execute({
      refreshToken:
        req.cookies[CookiesConstants.ESTABLISHMENT_REFRESH_TOKEN] ?? '',
    });
  }
}
