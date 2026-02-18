import { UserContext } from '@/shared/application/auth/services/logged-user.service';
import { CaslAbilityService } from '@/shared/infra/auth/services/casl/casl-ability.service';

const mockCan = jest.fn();
const mockBuild = jest.fn();

jest.mock('@casl/ability', () => ({
  AbilityBuilder: jest.fn().mockImplementation(() => ({
    can: mockCan,
    build: mockBuild,
  })),
  PureAbility: jest.fn(),
}));

describe('CaslAbilityService unit tests', () => {
  let service: CaslAbilityService;

  beforeEach(() => {
    service = new CaslAbilityService();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('createForUser', () => {
    it('should create ability with user permissions', () => {
      const mockAbility = { can: jest.fn() };
      mockBuild.mockReturnValue(mockAbility);

      const userContext: UserContext = {
        id: 'user-123',
        isEnabled: true,
        permissions: ['read:users', 'write:posts'],
      };

      const result = service.createForUser(userContext);

      expect(mockCan).toHaveBeenCalledWith('read', 'users');
      expect(mockCan).toHaveBeenCalledWith('write', 'posts');
      expect(mockCan).toHaveBeenCalledTimes(2);
      expect(mockBuild).toHaveBeenCalledTimes(1);
      expect(result).toBe(mockAbility);
      expect(service.ability).toBe(mockAbility);
    });

    it('should handle user with no permissions', () => {
      const mockAbility = { can: jest.fn() };
      mockBuild.mockReturnValue(mockAbility);

      const userContext: UserContext = {
        id: 'user-123',
        isEnabled: true,
        permissions: [],
      };

      const result = service.createForUser(userContext);

      expect(mockCan).not.toHaveBeenCalled();
      expect(mockBuild).toHaveBeenCalledTimes(1);
      expect(result).toBe(mockAbility);
    });

    it('should handle user with single permission', () => {
      const mockAbility = { can: jest.fn() };
      mockBuild.mockReturnValue(mockAbility);

      const userContext: UserContext = {
        id: 'user-123',
        isEnabled: true,
        permissions: ['admin:system'],
      };

      service.createForUser(userContext);

      expect(mockCan).toHaveBeenCalledWith('admin', 'system');
      expect(mockCan).toHaveBeenCalledTimes(1);
      expect(mockBuild).toHaveBeenCalledTimes(1);
    });

    it('should handle user with multiple permissions', () => {
      const mockAbility = { can: jest.fn() };
      mockBuild.mockReturnValue(mockAbility);

      const userContext: UserContext = {
        id: 'user-123',
        isEnabled: true,
        permissions: [
          'read:users',
          'write:users',
          'delete:users',
          'read:posts',
          'write:posts',
        ],
      };

      const result = service.createForUser(userContext);

      expect(mockCan).toHaveBeenCalledTimes(5);
      expect(mockCan).toHaveBeenNthCalledWith(1, 'read', 'users');
      expect(mockCan).toHaveBeenNthCalledWith(2, 'write', 'users');
      expect(mockCan).toHaveBeenNthCalledWith(3, 'delete', 'users');
      expect(mockCan).toHaveBeenNthCalledWith(4, 'read', 'posts');
      expect(mockCan).toHaveBeenNthCalledWith(5, 'write', 'posts');
      expect(result).toBe(mockAbility);
    });

    it('should correctly split permission string into action and resource', () => {
      const mockAbility = { can: jest.fn() };
      mockBuild.mockReturnValue(mockAbility);

      const userContext: UserContext = {
        id: 'user-123',
        isEnabled: true,
        permissions: ['manage:organizations'],
      };

      service.createForUser(userContext);

      expect(mockCan).toHaveBeenCalledWith('manage', 'organizations');
    });

    it('should store ability in service instance', () => {
      const mockAbility = { can: jest.fn() };
      mockBuild.mockReturnValue(mockAbility);

      const userContext: UserContext = {
        id: 'user-123',
        isEnabled: true,
        permissions: ['read:users'],
      };

      service.createForUser(userContext);

      expect(service.ability).toBe(mockAbility);
    });

    it('should update ability on subsequent calls', () => {
      const mockAbility1 = { can: jest.fn(), id: 1 };
      const mockAbility2 = { can: jest.fn(), id: 2 };

      mockBuild
        .mockReturnValueOnce(mockAbility1)
        .mockReturnValueOnce(mockAbility2);

      const userContext1: UserContext = {
        id: 'user-123',
        isEnabled: true,
        permissions: ['read:users'],
      };

      service.createForUser(userContext1);
      expect(service.ability).toBe(mockAbility1);

      const userContext2: UserContext = {
        id: 'user-456',
        isEnabled: true,
        permissions: ['write:posts'],
      };

      service.createForUser(userContext2);
      expect(service.ability).toBe(mockAbility2);
    });
  });
});
