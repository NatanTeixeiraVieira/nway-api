type BuildEstablishmentSuspendedEmailProps = {
  establishmentName: string;
  durationInDays: number;
  expiresAt: Date;
  reason: string;
};

export function buildEstablishmentSuspendedEmail({
  establishmentName,
  durationInDays,
  expiresAt,
  reason,
}: BuildEstablishmentSuspendedEmailProps): string {
  const formattedExpiresAt = expiresAt.toLocaleString('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  });

  return `
    <div style="font-family: Arial, Helvetica, sans-serif; background-color: #F4F5F7; padding: 32px 16px;">
      <div style="max-width: 520px; margin: 0 auto; background-color: #FFFFFF; border-radius: 12px; overflow: hidden; border: 1px solid #E5E7EB;">
        <div style="background-color: #D97706; padding: 24px 32px;">
          <h1 style="margin: 0; color: #FFFFFF; font-size: 20px;">Sua conta foi suspensa</h1>
        </div>
        <div style="padding: 32px;">
          <p style="color: #1E293B; font-size: 15px; line-height: 1.6;">Olá,</p>
          <p style="color: #1E293B; font-size: 15px; line-height: 1.6;">
            O estabelecimento <strong>${establishmentName}</strong> teve sua conta
            <strong>suspensa temporariamente</strong> na plataforma NWay por um
            administrador.
          </p>
          <table style="width: 100%; border-collapse: collapse; margin: 24px 0;">
            <tr>
              <td style="padding: 12px 16px; background-color: #FFFBEB; border-radius: 8px 8px 0 0; color: #92400E; font-size: 13px; font-weight: bold;">
                Duração
              </td>
            </tr>
            <tr>
              <td style="padding: 4px 16px 16px; background-color: #FFFBEB; color: #1E293B; font-size: 15px;">
                ${durationInDays} dia(s) — até ${formattedExpiresAt}
              </td>
            </tr>
            <tr>
              <td style="padding: 12px 16px; background-color: #FFFBEB; color: #92400E; font-size: 13px; font-weight: bold;">
                Motivo informado
              </td>
            </tr>
            <tr>
              <td style="padding: 4px 16px 16px; background-color: #FFFBEB; border-radius: 0 0 8px 8px; color: #1E293B; font-size: 15px;">
                ${reason}
              </td>
            </tr>
          </table>
          <p style="color: #1E293B; font-size: 15px; line-height: 1.6;">
            Enquanto a suspensão estiver ativa, o painel do estabelecimento
            ficará indisponível e clientes não conseguirão visualizar ou
            realizar pedidos. A conta será <strong>reativada automaticamente</strong>
            ao final do período informado.
          </p>
        </div>
      </div>
    </div>
  `;
}
