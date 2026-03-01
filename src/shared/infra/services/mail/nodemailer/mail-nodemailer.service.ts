import {
  EnvConfigService,
  NodeEnv,
} from '@/shared/application/env-config/env-config.service';
import {
  MailOptions,
  MailService,
} from '@/shared/application/services/mail.service';
import * as nodemailer from 'nodemailer';

export class MailNodemailerService implements MailService {
  private transporter: nodemailer.Transporter;

  constructor(private readonly envConfigService: EnvConfigService) {
    const localEnvs: NodeEnv[] = ['development', 'test'];

    this.transporter = nodemailer.createTransport({
      host: envConfigService.getApplicationMailHost(),
      port: envConfigService.getApplicationMailPort(),
      secure: false, // Create in .env
      auth: localEnvs.includes(envConfigService.getNodeEnv())
        ? undefined
        : {
            user: envConfigService.getApplicationMailUser(),
            pass: envConfigService.getApplicationMailPassword(),
          },
    });
  }

  async sendMail(mailOptions: MailOptions): Promise<void> {
    await this.transporter.sendMail({
      to: mailOptions.to,
      html: mailOptions.content,
      subject: mailOptions.subject,
      from: this.envConfigService.getApplicationMailUser(),
    });
  }
}
