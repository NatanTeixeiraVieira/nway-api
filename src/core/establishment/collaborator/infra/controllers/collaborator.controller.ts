import { CheckEmailUseCase } from '@/core/establishment/collaborator/application/usecases/check-email/check-email.usecase';
import { CreateCollaboratorUseCase } from '@/core/establishment/collaborator/application/usecases/create/create-collaborator.usecase';
import { DeleteCollaboratorUseCase } from '@/core/establishment/collaborator/application/usecases/delete/delete-collaborator.usecase';
import { FindCollaboratorMeUseCase } from '@/core/establishment/collaborator/application/usecases/find-me/find-collaborator-me.usecase';
import { FindCollaboratorsPaginatedUseCase } from '@/core/establishment/collaborator/application/usecases/find-paginated/find-collaborators-paginated.usecase';
import { ForgotPasswordUseCase } from '@/core/establishment/collaborator/application/usecases/forgot-password/forgot-password.usecase';
import { CollaboratorLoginUseCase } from '@/core/establishment/collaborator/application/usecases/login/collaborator-login.usecase';
import { CollaboratorLogoutUseCase } from '@/core/establishment/collaborator/application/usecases/logout/collaborator-logout.usecase';
import { CollaboratorRefreshTokenUseCase } from '@/core/establishment/collaborator/application/usecases/refresh/collaborator-refresh-token.usecase';
import { ResendVerifyEmailCodeUseCase } from '@/core/establishment/collaborator/application/usecases/resend-verify-email-code/resend-verify-email-code.usecase';
import { ResetPasswordUseCase } from '@/core/establishment/collaborator/application/usecases/reset-password/reset-password.usecase';
import { UpdateCollaboratorUseCase } from '@/core/establishment/collaborator/application/usecases/update/update-collaborator.usecase';
import { CollaboratorCheckEmailDocResponse } from '@/core/establishment/collaborator/infra/decorators/collaborator-check-email-doc-response.decorator';
import { CollaboratorCreateDocResponse } from '@/core/establishment/collaborator/infra/decorators/collaborator-create-doc-response.decorator';
import { CollaboratorDeleteDocResponse } from '@/core/establishment/collaborator/infra/decorators/collaborator-delete-doc-response.decorator';
import { CollaboratorFindMeDocResponse } from '@/core/establishment/collaborator/infra/decorators/collaborator-find-me-doc-response.decorator';
import { CollaboratorForgotPasswordDocResponse } from '@/core/establishment/collaborator/infra/decorators/collaborator-forgot-password-doc-response.decorator';
import { CollaboratorLoginDocResponse } from '@/core/establishment/collaborator/infra/decorators/collaborator-login-doc-response.decorator';
import { CollaboratorLogoutDocResponse } from '@/core/establishment/collaborator/infra/decorators/collaborator-logout-doc-response.decorator';
import { CollaboratorRefreshTokenDocResponse } from '@/core/establishment/collaborator/infra/decorators/collaborator-refresh-token-doc-response.decorator';
import { CollaboratorResendVerifyEmailCodeDocResponse } from '@/core/establishment/collaborator/infra/decorators/collaborator-resend-verify-email-code-doc-response.decorator';
import { CollaboratorResetPasswordDocResponse } from '@/core/establishment/collaborator/infra/decorators/collaborator-reset-password-doc-response.decorator';
import { CollaboratorUpdateDocResponse } from '@/core/establishment/collaborator/infra/decorators/collaborator-update-doc-response.decorator';
import { CheckEmailDto } from '@/core/establishment/collaborator/infra/dtos/check-email.dto';
import { CreateCollaboratorDto } from '@/core/establishment/collaborator/infra/dtos/create-collaborator.dto';
import { CollaboratorForgotPasswordDto } from '@/core/establishment/collaborator/infra/dtos/forgot-password.dto';
import { CollaboratorLoginDto } from '@/core/establishment/collaborator/infra/dtos/login.dto';
import { ResendVerifyEmailCodeDto } from '@/core/establishment/collaborator/infra/dtos/resend-verify-email-code.dto';
import { CollaboratorResetPasswordDto } from '@/core/establishment/collaborator/infra/dtos/reset-password.dto';
import { UpdateCollaboratorDto } from '@/core/establishment/collaborator/infra/dtos/update-collaborator.dto';
import { CreateCollaboratorPresenter } from '@/core/establishment/collaborator/infra/presenters/create-collaborator.presenter';
import { FindCollaboratorMePresenter } from '@/core/establishment/collaborator/infra/presenters/find-collaborator-me.presenter';
import { FindCollaboratorsPaginatedPresenter } from '@/core/establishment/collaborator/infra/presenters/find-collaborators-paginated.presenter';
import { CookiesConstants } from '@/shared/application/auth/constants/cookies';
import { Permissions } from '@/shared/domain/auth/permissions/permissions';
import { Public } from '@/shared/infra/auth/decorators/authentication.decorator';
import { Permission } from '@/shared/infra/auth/decorators/permission.decorator';
import { Controller } from '@/shared/infra/decorators/http/controller.decorator';
import { PaginationQueryDto } from '@/shared/infra/dtos/pagination';
import {
  Body,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
  Req,
} from '@nestjs/common';
// Side-effect import: brings @fastify/cookie's `FastifyRequest.cookies`
// type augmentation into scope for entry points that don't go through
// main.ts (where the plugin is normally registered).
import '@fastify/cookie';
import { FastifyRequest } from 'fastify';
import { Throttle } from '@nestjs/throttler';

@Controller('collaborator')
export class CollaboratorController {
  constructor(
    private readonly findCollaboratorsPaginatedUseCase: FindCollaboratorsPaginatedUseCase,
    private readonly findCollaboratorMeUseCase: FindCollaboratorMeUseCase,
    private readonly checkEmailUseCase: CheckEmailUseCase,
    private readonly collaboratorLoginUseCase: CollaboratorLoginUseCase,
    private readonly collaboratorLogoutUseCase: CollaboratorLogoutUseCase,
    private readonly collaboratorRefreshTokenUseCase: CollaboratorRefreshTokenUseCase,
    private readonly createCollaboratorUseCase: CreateCollaboratorUseCase,
    private readonly updateCollaboratorUseCase: UpdateCollaboratorUseCase,
    private readonly deleteCollaboratorUseCase: DeleteCollaboratorUseCase,
    private readonly forgotPasswordUseCase: ForgotPasswordUseCase,
    private readonly resetPasswordUseCase: ResetPasswordUseCase,
    private readonly resendVerifyEmailCodeUseCase: ResendVerifyEmailCodeUseCase,
  ) {}

  @Permission(Permissions.COLLABORATOR_FIND_ALL_PAGINATED)
  @Get()
  async findCollaboratorsPaginated(
    @Query() paginationQuery: PaginationQueryDto,
  ): Promise<FindCollaboratorsPaginatedPresenter> {
    const output = await this.findCollaboratorsPaginatedUseCase.execute({
      pagination: paginationQuery,
    });
    return new FindCollaboratorsPaginatedPresenter(output);
  }

  @CollaboratorFindMeDocResponse()
  @Get('/me')
  async findMe(): Promise<FindCollaboratorMePresenter> {
    const output = await this.findCollaboratorMeUseCase.execute();
    return new FindCollaboratorMePresenter(output);
  }

  @CollaboratorCreateDocResponse()
  @Permission(Permissions.COLLABORATOR_CREATE)
  @Post()
  async createCollaborator(
    @Body() createCollaboratorDto: CreateCollaboratorDto,
  ): Promise<CreateCollaboratorPresenter> {
    const output = await this.createCollaboratorUseCase.execute(
      createCollaboratorDto,
    );
    return new CreateCollaboratorPresenter(output);
  }

  @CollaboratorUpdateDocResponse()
  @Permission(Permissions.COLLABORATOR_UPDATE)
  @Put('/:id')
  async updateCollaborator(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateCollaboratorDto: UpdateCollaboratorDto,
  ): Promise<void> {
    await this.updateCollaboratorUseCase.execute({
      ...updateCollaboratorDto,
      id,
    });
  }

  @CollaboratorCheckEmailDocResponse()
  @HttpCode(HttpStatus.OK)
  @Public()
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @Post('/check-email')
  async checkEmail(@Body() checkEmailDto: CheckEmailDto): Promise<void> {
    await this.checkEmailUseCase.execute(checkEmailDto);
  }

  @CollaboratorResendVerifyEmailCodeDocResponse()
  @HttpCode(HttpStatus.OK)
  @Public()
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @Post('/resend-verify-email-code')
  async resendVerifyEmailCode(
    @Body() resendVerifyEmailCodeDto: ResendVerifyEmailCodeDto,
  ): Promise<void> {
    await this.resendVerifyEmailCodeUseCase.execute(resendVerifyEmailCodeDto);
  }

  @CollaboratorLoginDocResponse()
  @HttpCode(HttpStatus.OK)
  @Public()
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @Post('/login')
  async login(@Body() loginDto: CollaboratorLoginDto): Promise<void> {
    return await this.collaboratorLoginUseCase.execute(loginDto);
  }

  @CollaboratorLogoutDocResponse()
  @HttpCode(HttpStatus.OK)
  @Post('/logout')
  async logout(@Req() req: FastifyRequest): Promise<void> {
    await this.collaboratorLogoutUseCase.execute({
      refreshToken:
        req.cookies[CookiesConstants.ESTABLISHMENT_REFRESH_TOKEN] ?? '',
    });
  }

  @CollaboratorRefreshTokenDocResponse()
  @HttpCode(HttpStatus.OK)
  @Public()
  @Throttle({ default: { limit: 30, ttl: 60000 } })
  @Post('/refresh')
  async refreshToken(@Req() req: FastifyRequest): Promise<void> {
    return await this.collaboratorRefreshTokenUseCase.execute({
      refreshToken:
        req.cookies[CookiesConstants.ESTABLISHMENT_REFRESH_TOKEN] ?? '',
    });
  }

  @CollaboratorDeleteDocResponse()
  @Permission(Permissions.COLLABORATOR_DELETE)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete('/:id')
  async deleteCollaborator(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<void> {
    await this.deleteCollaboratorUseCase.execute({ id });
  }

  @CollaboratorForgotPasswordDocResponse()
  @HttpCode(HttpStatus.OK)
  @Public()
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @Post('/forgot-password')
  async forgotPassword(
    @Body() forgotPasswordDto: CollaboratorForgotPasswordDto,
  ): Promise<void> {
    await this.forgotPasswordUseCase.execute(forgotPasswordDto);
  }

  @CollaboratorResetPasswordDocResponse()
  @HttpCode(HttpStatus.OK)
  @Public()
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @Post('/:id/reset-password')
  async resetPassword(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() resetPasswordDto: CollaboratorResetPasswordDto,
  ): Promise<void> {
    await this.resetPasswordUseCase.execute({ ...resetPasswordDto, id });
  }
}
