import { FindRoleService } from '@/core/establishment/role/application/services/find-role-by-id.service';
import { RoleAdminName } from '@/core/establishment/role/domain/entities/role.aggregate';
import { RoleRepository } from '@/core/establishment/role/domain/repositories/role.repository';
import { AdminRoleDataBuilder } from '@/core/establishment/role/domain/testing/helpers/role-data-builder';
import { InternalServerError } from '@/shared/application/errors/internal-server-error';

describe('FindRoleService unit tests', () => {
  let sut: FindRoleService;
  let mockRoleRepository: jest.Mocked<RoleRepository>;

  beforeEach(() => {
    jest.clearAllMocks();

    mockRoleRepository = {
      findByName: jest.fn(),
    } as any;

    sut = new FindRoleService(mockRoleRepository);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('findAdminRole', () => {
    it('should return admin role when found', async () => {
      const mockAdminRole = AdminRoleDataBuilder();

      mockRoleRepository.findByName.mockResolvedValueOnce(mockAdminRole);

      const result = await sut.findAdminRole();

      expect(result).toEqual(mockAdminRole);
      expect(mockRoleRepository.findByName).toHaveBeenCalledWith(RoleAdminName);
      expect(mockRoleRepository.findByName).toHaveBeenCalledTimes(1);
    });

    it('should throw InternalServerError when admin role is not found', async () => {
      mockRoleRepository.findByName.mockResolvedValueOnce(null);

      await expect(sut.findAdminRole()).rejects.toThrow(InternalServerError);
      await expect(sut.findAdminRole()).rejects.toThrow('Role not found');
      expect(mockRoleRepository.findByName).toHaveBeenCalledWith(RoleAdminName);
    });

    it('should throw InternalServerError when admin role is undefined', async () => {
      mockRoleRepository.findByName.mockResolvedValueOnce(undefined as any);

      await expect(sut.findAdminRole()).rejects.toThrow(InternalServerError);
      await expect(sut.findAdminRole()).rejects.toThrow('Role not found');
    });

    it('should propagate repository errors', async () => {
      const repositoryError = new Error('Database connection failed');
      mockRoleRepository.findByName.mockRejectedValueOnce(repositoryError);

      await expect(sut.findAdminRole()).rejects.toThrow(
        'Database connection failed',
      );

      expect(mockRoleRepository.findByName).toHaveBeenCalledWith(RoleAdminName);
    });

    it('should call repository method with correct admin role name', async () => {
      const mockAdminRole = AdminRoleDataBuilder();
      mockRoleRepository.findByName.mockResolvedValueOnce(mockAdminRole);

      await sut.findAdminRole();

      expect(mockRoleRepository.findByName).toHaveBeenCalledWith(RoleAdminName);
      expect(mockRoleRepository.findByName).toHaveBeenCalledWith(
        'ESTABLISHMENT_ADMIN',
      );
    });

    it('should return role with admin name', async () => {
      const mockAdminRole = AdminRoleDataBuilder({
        description: 'Custom admin description',
      });

      mockRoleRepository.findByName.mockResolvedValueOnce(mockAdminRole);

      const result = await sut.findAdminRole();

      expect(result.name).toBe(RoleAdminName);
      expect(result.description).toBe('Custom admin description');
    });

    it('should handle multiple consecutive calls', async () => {
      const mockAdminRole = AdminRoleDataBuilder();
      mockRoleRepository.findByName.mockResolvedValue(mockAdminRole);

      const result1 = await sut.findAdminRole();
      const result2 = await sut.findAdminRole();

      expect(result1).toEqual(mockAdminRole);
      expect(result2).toEqual(mockAdminRole);
      expect(mockRoleRepository.findByName).toHaveBeenCalledTimes(2);
    });

    it('should fail on first call and succeed on retry', async () => {
      const mockAdminRole = AdminRoleDataBuilder();
      mockRoleRepository.findByName
        .mockRejectedValueOnce(new Error('Temporary error'))
        .mockResolvedValueOnce(mockAdminRole);

      await expect(sut.findAdminRole()).rejects.toThrow('Temporary error');

      const result = await sut.findAdminRole();

      expect(result).toEqual(mockAdminRole);
      expect(mockRoleRepository.findByName).toHaveBeenCalledTimes(2);
    });
  });
});
