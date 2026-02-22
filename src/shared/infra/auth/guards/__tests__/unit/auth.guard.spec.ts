import { FindCollaboratorUserByIdService } from '@/core/establishment/collaborator/application/services/find-collaborator.service';
import { CookiesConstants } from '@/shared/application/auth/constants/cookies';
import { UserContext } from '@/shared/application/auth/services/logged-user.service';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { ForbiddenError } from '@/shared/application/errors/forbidden-error';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { Id } from '@/shared/domain/vos/id.vo';
import { IS_PUBLIC_KEY } from '@/shared/infra/auth/decorators/authentication.decorator';
import { AuthGuard } from '@/shared/infra/auth/guards/auth.guard';
import { CaslAbilityService } from '@/shared/infra/auth/services/casl/casl-ability.service';

describe('AuthGuard unit tests', () => {
  let guard: AuthGuard;
  let mockAbilityService: jest.Mocked<CaslAbilityService>;
  let mockFindCollaboratorById: jest.Mocked<FindCollaboratorUserByIdService>;
  let mockJwtService: any;
  let mockReflector: any;
  let mockLoggedUserService: any;

  const createMockExecutionContext = (
    cookies: Record<string, string> = {},
  ): any => {
    return {
      switchToHttp: jest.fn().mockReturnValue({
        getRequest: jest.fn().mockReturnValue({ cookies }),
      }),
      getHandler: jest.fn(),
      getClass: jest.fn(),
    };
  };

  beforeEach(() => {
    mockAbilityService = { createForUser: jest.fn() } as any;
    mockFindCollaboratorById = { findByEmail: jest.fn() } as any;
    mockJwtService = { verify: jest.fn() };
    mockReflector = { getAllAndOverride: jest.fn() };
    mockLoggedUserService = { setLoggedUser: jest.fn() };

    guard = new AuthGuard(
      mockAbilityService,
      mockLoggedUserService,
      mockFindCollaboratorById,
      mockJwtService,
      mockReflector,
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Public Routes', () => {
    it('should allow access to public routes without authentication', async () => {
      const context = createMockExecutionContext();
      mockReflector.getAllAndOverride.mockReturnValue(true);

      const result = await guard.canActivate(context);

      expect(result).toBe(true);
      expect(mockReflector.getAllAndOverride).toHaveBeenCalledWith(
        IS_PUBLIC_KEY,
        [context.getHandler(), context.getClass()],
      );
      expect(mockJwtService.verify).not.toHaveBeenCalled();
    });
  });

  describe('Token Validation', () => {
    beforeEach(() => {
      mockReflector.getAllAndOverride.mockReturnValue(false);
    });

    it('should throw UnauthorizedError when token is missing', async () => {
      const context = createMockExecutionContext({});

      await expect(guard.canActivate(context)).rejects.toThrow(
        new UnauthorizedError(ErrorCodeApp.INVALID_ACCESS_TOKEN),
      );
    });

    it('should verify token from cookies', async () => {
      const token = 'valid-jwt-token';
      const context = createMockExecutionContext({
        [CookiesConstants.ESTABLISHMENT_ACCESS_TOKEN]: token,
      });

      mockJwtService.verify.mockReturnValue({ email: 'user@example.com' });
      mockFindCollaboratorById.findByEmail.mockResolvedValue(null);

      await expect(guard.canActivate(context)).rejects.toThrow();
      expect(mockJwtService.verify).toHaveBeenCalledWith(token);
    });
  });

  describe('User Validation', () => {
    const validToken = 'valid-jwt-token';
    const mockPayload = { email: 'user@example.com' };

    beforeEach(() => {
      mockReflector.getAllAndOverride.mockReturnValue(false);
      mockJwtService.verify.mockReturnValue(mockPayload);
    });

    it('should throw UnauthorizedError when user is not found', async () => {
      const context = createMockExecutionContext({
        [CookiesConstants.ESTABLISHMENT_ACCESS_TOKEN]: validToken,
      });

      mockFindCollaboratorById.findByEmail.mockResolvedValue(null);

      await expect(guard.canActivate(context)).rejects.toThrow(
        new UnauthorizedError(ErrorCodeApp.INVALID_ACCESS_TOKEN),
      );
    });

    it('should throw UnauthorizedError when user is disabled', async () => {
      const context = createMockExecutionContext({
        [CookiesConstants.ESTABLISHMENT_ACCESS_TOKEN]: validToken,
      });

      mockFindCollaboratorById.findByEmail.mockResolvedValue({
        id: 'user-123',
        isEnabled: false,
        context: 'collaborator',
        establishmentId: new Id(),
        permissions: [],
      });

      await expect(guard.canActivate(context)).rejects.toThrow(
        new UnauthorizedError(ErrorCodeApp.FORBIDDEN),
      );
    });

    it('should allow access for enabled user without permission requirements', async () => {
      const context = createMockExecutionContext({
        [CookiesConstants.ESTABLISHMENT_ACCESS_TOKEN]: validToken,
      });

      mockReflector.getAllAndOverride
        .mockReturnValueOnce(false)
        .mockReturnValueOnce(undefined);

      mockFindCollaboratorById.findByEmail.mockResolvedValue({
        id: 'user-123',
        context: 'collaborator',
        establishmentId: new Id(),
        isEnabled: true,
        permissions: [],
      });

      const result = await guard.canActivate(context);

      expect(result).toBe(true);
    });
  });

  describe('Permission Validation', () => {
    const validToken = 'valid-jwt-token';
    const mockUser: UserContext = {
      id: 'user-123',
      isEnabled: true,
      context: 'collaborator',
      establishmentId: new Id(),
      permissions: ['read:users', 'write:users'],
    };

    beforeEach(() => {
      mockReflector.getAllAndOverride.mockReturnValueOnce(false);
      mockJwtService.verify.mockReturnValue({ email: 'user@example.com' });
      mockFindCollaboratorById.findByEmail.mockResolvedValue(mockUser);
    });

    it('should allow access when user has all required permissions', async () => {
      const context = createMockExecutionContext({
        [CookiesConstants.ESTABLISHMENT_ACCESS_TOKEN]: validToken,
      });

      const requiredPermissions = [
        { action: 'read', resource: 'users' },
        { action: 'write', resource: 'users' },
      ];

      mockReflector.getAllAndOverride.mockReturnValueOnce(requiredPermissions);

      const mockAbility = { can: jest.fn().mockReturnValue(true) };
      mockAbilityService.createForUser.mockReturnValue(mockAbility as any);

      const result = await guard.canActivate(context);

      expect(result).toBe(true);
      expect(mockAbilityService.createForUser).toHaveBeenCalledWith({
        id: mockUser.id,
        context: mockUser.context,
        establishmentId: mockUser.establishmentId,
        isEnabled: mockUser.isEnabled,
        permissions: mockUser.permissions,
      });
      expect(mockAbility.can).toHaveBeenCalledTimes(2);
      expect(mockLoggedUserService.setLoggedUser).toHaveBeenCalledTimes(1);
      expect(mockLoggedUserService.setLoggedUser).toHaveBeenCalledWith(
        mockUser,
      );
    });

    it('should throw ForbiddenError when user lacks required permissions', async () => {
      const context = createMockExecutionContext({
        [CookiesConstants.ESTABLISHMENT_ACCESS_TOKEN]: validToken,
      });

      const requiredPermissions = [
        { action: 'read', resource: 'users' },
        { action: 'delete', resource: 'users' },
      ];

      mockReflector.getAllAndOverride.mockReturnValueOnce(requiredPermissions);

      const mockAbility = {
        can: jest.fn().mockReturnValueOnce(true).mockReturnValueOnce(false),
      };
      mockAbilityService.createForUser.mockReturnValue(mockAbility as any);

      await expect(guard.canActivate(context)).rejects.toThrow(
        new ForbiddenError(ErrorCodeApp.FORBIDDEN),
      );
    });

    it('should skip permission check when no permissions are required', async () => {
      const context = createMockExecutionContext({
        [CookiesConstants.ESTABLISHMENT_ACCESS_TOKEN]: validToken,
      });

      mockReflector.getAllAndOverride.mockReturnValueOnce(undefined);

      const result = await guard.canActivate(context);

      expect(result).toBe(true);
      expect(mockAbilityService.createForUser).not.toHaveBeenCalled();
    });
  });
});
