type BuildCollaboratorActivateAccountEmailProps = {
  code: string;
};

export function buildCollaboratorActivateAccountEmail({
  code,
}: BuildCollaboratorActivateAccountEmailProps): string {
  return `
    <div style="font-family: Arial, Helvetica, sans-serif; background-color: #F4F5F7; padding: 32px 16px;">
      <div style="max-width: 520px; margin: 0 auto; background-color: #FFFFFF; border-radius: 12px; overflow: hidden; border: 1px solid #E5E7EB;">
        <div style="background-color: #2563EB; padding: 24px 32px;">
          <h1 style="margin: 0; color: #FFFFFF; font-size: 20px;">Ative o cadastro do estabelecimento</h1>
        </div>
        <div style="padding: 32px;">
          <p style="color: #1E293B; font-size: 15px; line-height: 1.6;">
            Olá! O seu código de ativação da conta é:
          </p>
          <table style="width: 100%; border-collapse: collapse; margin: 24px 0;">
            <tr>
              <td style="padding: 16px; background-color: #EFF6FF; border-radius: 8px; text-align: center;">
                <span style="color: #2563EB; font-size: 24px; font-weight: bold; letter-spacing: 4px;">
                  ${code}
                </span>
              </td>
            </tr>
          </table>
          <p style="color: #1E293B; font-size: 15px; line-height: 1.6;">
            Este código expira em 5 minutos. Se você não solicitou este cadastro, ignore este e-mail.
          </p>
        </div>
      </div>
    </div>
  `;
}
