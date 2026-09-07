type BuildCustomerVerifyEmailEmailProps = {
  customerName: string;
  verifyUrl: string;
};

export function buildCustomerVerifyEmailEmail({
  customerName,
  verifyUrl,
}: BuildCustomerVerifyEmailEmailProps): string {
  return `
    <div style="font-family: Arial, Helvetica, sans-serif; background-color: #F4F5F7; padding: 32px 16px;">
      <div style="max-width: 520px; margin: 0 auto; background-color: #FFFFFF; border-radius: 12px; overflow: hidden; border: 1px solid #E5E7EB;">
        <div style="background-color: #2563EB; padding: 24px 32px;">
          <h1 style="margin: 0; color: #FFFFFF; font-size: 20px;">Confirme seu email</h1>
        </div>
        <div style="padding: 32px;">
          <p style="color: #1E293B; font-size: 15px; line-height: 1.6;">Olá, ${customerName},</p>
          <p style="color: #1E293B; font-size: 15px; line-height: 1.6;">
            Recebemos seu cadastro na NWay. Clique no botão abaixo para
            confirmar seu email e ativar sua conta:
          </p>
          <table style="width: 100%; border-collapse: collapse; margin: 24px 0;">
            <tr>
              <td style="padding: 16px; background-color: #EFF6FF; border-radius: 8px; text-align: center;">
                <a href="${verifyUrl}" style="color: #2563EB; font-size: 15px; font-weight: bold; text-decoration: none;">
                  Confirmar email
                </a>
              </td>
            </tr>
          </table>
          <p style="color: #1E293B; font-size: 15px; line-height: 1.6;">
            Este link expira em 24 horas. Se você não fez esse cadastro,
            ignore este e-mail.
          </p>
        </div>
      </div>
    </div>
  `;
}
