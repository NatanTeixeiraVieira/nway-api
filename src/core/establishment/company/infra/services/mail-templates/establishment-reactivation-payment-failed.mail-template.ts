type BuildEstablishmentReactivationPaymentFailedEmailProps = {
  establishmentName: string;
  updateUrl: string;
};

export function buildEstablishmentReactivationPaymentFailedEmail({
  establishmentName,
  updateUrl,
}: BuildEstablishmentReactivationPaymentFailedEmailProps): string {
  return `
    <div style="font-family: Arial, Helvetica, sans-serif; background-color: #F4F5F7; padding: 32px 16px;">
      <div style="max-width: 520px; margin: 0 auto; background-color: #FFFFFF; border-radius: 12px; overflow: hidden; border: 1px solid #E5E7EB;">
        <div style="background-color: #D97706; padding: 24px 32px;">
          <h1 style="margin: 0; color: #FFFFFF; font-size: 20px;">Não conseguimos processar a cobrança</h1>
        </div>
        <div style="padding: 32px;">
          <p style="color: #1E293B; font-size: 15px; line-height: 1.6;">Olá,</p>
          <p style="color: #1E293B; font-size: 15px; line-height: 1.6;">
            Confirmamos o pedido de reativação do estabelecimento
            <strong>${establishmentName}</strong>, mas não foi possível cobrar o
            método de pagamento salvo (cartão vencido, recusado ou similar).
          </p>
          <p style="color: #1E293B; font-size: 15px; line-height: 1.6;">
            Para concluir a reativação, atualize o método de pagamento pelo
            link abaixo:
          </p>
          <table style="width: 100%; border-collapse: collapse; margin: 24px 0;">
            <tr>
              <td style="padding: 16px; background-color: #FFFBEB; border-radius: 8px; text-align: center;">
                <a href="${updateUrl}" style="color: #2563EB; font-size: 15px; font-weight: bold; text-decoration: none;">
                  Atualizar método de pagamento
                </a>
              </td>
            </tr>
          </table>
          <p style="color: #1E293B; font-size: 15px; line-height: 1.6;">
            Até que o pagamento seja corrigido, a conta permanece sem acesso à
            plataforma.
          </p>
        </div>
      </div>
    </div>
  `;
}
