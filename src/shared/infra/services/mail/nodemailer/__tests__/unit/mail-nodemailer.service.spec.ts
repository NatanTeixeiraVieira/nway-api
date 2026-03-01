import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import { MailOptions } from '@/shared/application/services/mail.service';
import * as nodemailer from 'nodemailer';
import { MailNodemailerService } from '../../mail-nodemailer.service';

jest.mock('nodemailer');
jest.mock('@/shared/application/env-config/env-config.service');

describe('MailNodemailerService unit tests', () => {
  let sut: MailNodemailerService;
  let mockEnvConfigService: jest.Mocked<EnvConfigService>;
  let mockTransporter: jest.Mocked<nodemailer.Transporter>;

  beforeEach(() => {
    mockTransporter = {
      sendMail: jest.fn().mockResolvedValue({}),
    } as any;

    jest.mocked(nodemailer.createTransport).mockReturnValue(mockTransporter);

    mockEnvConfigService = {
      getApplicationMailHost: jest.fn().mockReturnValue('smtp.test.com'),
      getApplicationMailPort: jest.fn().mockReturnValue(587),
      getNodeEnv: jest.fn().mockReturnValue('test'),
      getApplicationMailUser: jest.fn().mockReturnValue('test@mail.com'),
      getApplicationMailPassword: jest.fn(),
    } as any;

    sut = new MailNodemailerService(mockEnvConfigService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should send an email with correct parameters', async () => {
    const mailOptions: MailOptions = {
      to: 'test@example.com',
      subject: 'Test Subject',
      content: '<p>Test Content</p>',
    };

    await sut.sendMail(mailOptions);

    expect(mockTransporter.sendMail).toHaveBeenCalledWith({
      to: mailOptions.to,
      html: mailOptions.content,
      subject: mailOptions.subject,
      from: 'test@mail.com',
    });
    expect(mockTransporter.sendMail).toHaveBeenCalledTimes(1);
  });

  it('should create transporter with correct configuration in test environment', () => {
    expect(nodemailer.createTransport).toHaveBeenCalledWith({
      host: 'smtp.test.com',
      port: 587,
      secure: false,
      auth: undefined,
    });
  });

  it('should throw an error if sendMail fails', async () => {
    const mailOptions: MailOptions = {
      to: 'test@example.com',
      subject: 'Test Subject',
      content: '<p>Test Content</p>',
    };

    const error = new Error('Failed to send email');
    jest.mocked(mockTransporter.sendMail).mockRejectedValueOnce(error);

    await expect(sut.sendMail(mailOptions)).rejects.toThrow(
      'Failed to send email',
    );
  });
});
