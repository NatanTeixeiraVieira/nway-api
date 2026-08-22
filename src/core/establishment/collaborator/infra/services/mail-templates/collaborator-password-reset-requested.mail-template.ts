type BuildCollaboratorPasswordResetRequestedEmailProps = {
  collaboratorName: string;
  resetUrl: string;
};

export function buildCollaboratorPasswordResetRequestedEmail({
  collaboratorName,
  resetUrl,
}: BuildCollaboratorPasswordResetRequestedEmailProps): string {
  return `
    <div style="font-family: Arial, Helvetica, sans-serif; background-color: #F4F5F7; padding: 32px 16px;">
      <div style="max-width: 520px; margin: 0 auto; background-color: #FFFFFF; border-radius: 12px; overflow: hidden; border: 1px solid #E5E7EB;">
        <div style="background-color: #2563EB; padding: 24px 32px;">
          <h1 style="margin: 0; color: #FFFFFF; font-size: 20px;">Redefinição de senha</h1>
        </div>
        <div style="padding: 32px;">
          <p style="color: #1E293B; font-size: 15px; line-height: 1.6;">Olá, ${collaboratorName},</p>
          <p style="color: #1E293B; font-size: 15px; line-height: 1.6;">
            Recebemos uma solicitação para redefinir a senha da sua conta.
            Clique no botão abaixo para escolher uma nova senha:
          </p>
          <table style="width: 100%; border-collapse: collapse; margin: 24px 0;">
            <tr>
              <td style="padding: 16px; background-color: #EFF6FF; border-radius: 8px; text-align: center;">
                <a href="${resetUrl}" style="color: #2563EB; font-size: 15px; font-weight: bold; text-decoration: none;">
                  Redefinir senha
                </a>
              </td>
            </tr>
          </table>
          <p style="color: #1E293B; font-size: 15px; line-height: 1.6;">
            Este link expira em 60 minutos. Se você não solicitou essa alteração,
            ignore este e-mail — sua senha permanecerá a mesma.
          </p>
        </div>
      </div>
    </div>
  `;
}
