import { verifyTokenAgainstKeys } from '@/shared/infra/auth/utils/verify-token-against-keys';
import { JwtService } from '@nestjs/jwt';

describe('verifyTokenAgainstKeys unit tests', () => {
  let jwtService: jest.Mocked<JwtService>;

  beforeEach(() => {
    jwtService = {
      verify: jest.fn(),
    } as unknown as jest.Mocked<JwtService>;
  });

  it('should return the payload from the first key that verifies successfully', () => {
    const payload = { sub: '1', email: 'a@a.com', realm_access: { roles: [] } };

    jwtService.verify
      .mockImplementationOnce(() => {
        throw new Error('invalid signature');
      })
      .mockImplementationOnce(() => payload);

    const result = verifyTokenAgainstKeys(jwtService, 'token', [
      'key1',
      'key2',
      'key3',
    ]);

    expect(result).toEqual(payload);
    expect(jwtService.verify).toHaveBeenCalledTimes(2);
    expect(jwtService.verify).toHaveBeenNthCalledWith(1, 'token', {
      publicKey: 'key1',
    });
    expect(jwtService.verify).toHaveBeenNthCalledWith(2, 'token', {
      publicKey: 'key2',
    });
  });

  it('should return null when the token fails verification against every key', () => {
    jwtService.verify.mockImplementation(() => {
      throw new Error('invalid signature');
    });

    const result = verifyTokenAgainstKeys(jwtService, 'token', [
      'key1',
      'key2',
    ]);

    expect(result).toBeNull();
    expect(jwtService.verify).toHaveBeenCalledTimes(2);
  });
});
