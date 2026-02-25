import { RegisterCollaboratorService } from '@/core/establishment/collaborator/application/services/register-collaborator.service';
import { Collaborator } from '@/core/establishment/collaborator/domain/entities/collaborator.aggregate';
import { CollaboratorErrorCode } from '@/core/establishment/collaborator/domain/repositories/collaborator-error-code';
import { CollaboratorRepository } from '@/core/establishment/collaborator/domain/repositories/collaborator.repository';
import { FindRoleService } from '@/core/establishment/role/application/services/find-role-by-id.service';
import { AuthService } from '@/shared/application/auth/services/auth.service';
import { ConflictError } from '@/shared/application/errors/conflict-error';
import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import { MailService } from '@/shared/application/services/mail.service';
import { Id } from '@/shared/domain/vos/id.vo';

jest.mock(
  '@/core/establishment/collaborator/domain/entities/collaborator.aggregate',
);

describe('RegisterCollaboratorService unit tests', () => {
  let sut: RegisterCollaboratorService;
  let mockFindRoleService: jest.Mocked<FindRoleService>;
  let mockAuthService: jest.Mocked<AuthService>;
  let mockMailService: jest.Mocked<MailService>;
  let mockCollaboratorRepository: jest.Mocked<CollaboratorRepository>;
  let mockCollaborator: jest.Mocked<Collaborator>;

  beforeEach(() => {
    jest.clearAllMocks();

    mockFindRoleService = {
      findAdminRole: jest.fn(),
    } as any;

    mockAuthService = {
      generateEmailVerificationCode: jest.fn(),
      createAuthUser: jest.fn(),
    } as any;

    mockMailService = {
      sendMail: jest.fn(),
    } as any;

    mockCollaboratorRepository = {
      create: jest.fn(),
      findByEmail: jest.fn(),
    } as any;
    // default to no existing collaborator
    mockCollaboratorRepository.findByEmail.mockResolvedValue(null);

    mockCollaborator = {
      hasErrors: jest.fn().mockReturnValue(false),
      notification: {
        toJSON: jest.fn().mockReturnValue({}),
      },
      emailVerified: null,
      active: false,
    } as any;

    (Collaborator.createCollaboratorAdmin as jest.Mock).mockReturnValue(
      mockCollaborator,
    );

    sut = new RegisterCollaboratorService(
      mockFindRoleService,
      mockAuthService,
      mockMailService,
      mockCollaboratorRepository,
    );
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('register', () => {
    it('should register a collaborator successfully', async () => {
      const roleId = new Id();
      const establishmentId = new Id();
      const email = 'collaborator@example.com';
      const password = 'password123';
      const verifyEmailCode = '123456';

      mockFindRoleService.findAdminRole.mockResolvedValueOnce({
        id: roleId,
      } as any);
      mockAuthService.generateEmailVerificationCode.mockResolvedValueOnce(
        verifyEmailCode,
      );
      mockCollaboratorRepository.findByEmail.mockResolvedValueOnce(null);

      await sut.register({
        establishmentId,
        name: 'John Doe',
        email,
        password,
      });

      expect(mockCollaboratorRepository.findByEmail).toHaveBeenCalledWith(
        email,
      );
      expect(mockFindRoleService.findAdminRole).toHaveBeenCalledTimes(1);
      expect(
        mockAuthService.generateEmailVerificationCode,
      ).toHaveBeenCalledTimes(1);
      expect(Collaborator.createCollaboratorAdmin).toHaveBeenCalledWith({
        establishmentId,
        name: 'John Doe',
        email,
        password,
        verifyEmailCode,
        roleId,
      });
      expect(mockCollaboratorRepository.create).toHaveBeenCalledWith(
        mockCollaborator,
      );
      expect(mockAuthService.createAuthUser).toHaveBeenCalledWith({
        emailVerified: false,
        enabled: false,
        email,
        password,
      });
      expect(mockMailService.sendMail).toHaveBeenCalledWith({
        to: email,
        subject: 'Ative o cadastro do estabelecimento no Nextway',
        content: `Olá! O seu código de ativação da conta é ${verifyEmailCode}`,
      });
    });

    it('should throw EntityValidationError when collaborator has errors', async () => {
      const roleId = new Id();
      const establishmentId = new Id();
      const errors = { name: ['Name is required'] };

      mockFindRoleService.findAdminRole.mockResolvedValueOnce({
        id: roleId,
      } as any);
      mockAuthService.generateEmailVerificationCode.mockResolvedValueOnce(
        '123456',
      );
      mockCollaborator.hasErrors.mockReturnValueOnce(true);
      (mockCollaborator.notification.toJSON as any).mockReturnValueOnce(errors);
      mockCollaboratorRepository.findByEmail.mockResolvedValueOnce(null);

      await expect(
        sut.register({
          establishmentId,
          name: '',
          email: 'collaborator@example.com',
          password: 'password123',
        }),
      ).rejects.toThrow(EntityValidationError);

      expect(mockMailService.sendMail).not.toHaveBeenCalled();
    });

    it('should handle mail service error gracefully', async () => {
      const roleId = new Id();
      const establishmentId = new Id();
      const email = 'collaborator@example.com';
      const password = 'password123';
      const verifyEmailCode = '123456';

      mockFindRoleService.findAdminRole.mockResolvedValueOnce({
        id: roleId,
      } as any);
      mockAuthService.generateEmailVerificationCode.mockResolvedValueOnce(
        verifyEmailCode,
      );
      mockCollaboratorRepository.findByEmail.mockResolvedValueOnce(null);
      mockMailService.sendMail.mockRejectedValueOnce(
        new Error('Mail service error'),
      );

      await expect(
        sut.register({
          establishmentId,
          name: 'John Doe',
          email,
          password,
        }),
      ).resolves.not.toThrow();
    });

    it('should throw ConflictError when email is already in use', async () => {
      const establishmentId = new Id();
      const email = 'exists@example.com';

      // return an existing collaborator to simulate conflict
      mockCollaboratorRepository.findByEmail.mockResolvedValueOnce({} as any);

      await expect(
        sut.register({
          establishmentId,
          name: 'Alice',
          email,
          password: 'pwd',
        }),
      ).rejects.toThrow(
        new ConflictError(CollaboratorErrorCode.EMAIL_ALREADY_IN_USE),
      );

      expect(mockCollaboratorRepository.create).not.toHaveBeenCalled();
      expect(mockAuthService.createAuthUser).not.toHaveBeenCalled();
    });
  });
});
