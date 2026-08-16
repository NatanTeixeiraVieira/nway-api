type BuildEstablishmentDeactivatedEmailProps = {
  establishmentName: string;
  reason: string;
};

export function buildEstablishmentDeactivatedEmail({
  establishmentName,
  reason,
}: BuildEstablishmentDeactivatedEmailProps): string {
  return `
    <div style="font-family: Arial, Helvetica, sans-serif; background-color: #F4F5F7; padding: 32px 16px;">
      <div style="max-width: 520px; margin: 0 auto; background-color: #FFFFFF; border-radius: 12px; overflow: hidden; border: 1px solid #E5E7EB;">
        <div style="background-color: #DC2626; padding: 24px 32px;">
          <h1 style="margin: 0; color: #FFFFFF; font-size: 20px;">Sua conta foi desativada</h1>
        </div>
        <div style="padding: 32px;">
          <p style="color: #1E293B; font-size: 15px; line-height: 1.6;">Olá,</p>
          <p style="color: #1E293B; font-size: 15px; line-height: 1.6;">
            O estabelecimento <strong>${establishmentName}</strong> teve sua conta
            <strong>desativada permanentemente</strong> na plataforma NWay por um
            administrador. A assinatura foi cancelada imediatamente.
          </p>
          <table style="width: 100%; border-collapse: collapse; margin: 24px 0;">
            <tr>
              <td style="padding: 12px 16px; background-color: #FEF2F2; border-radius: 8px 8px 0 0; color: #B91C1C; font-size: 13px; font-weight: bold;">
                Motivo informado
              </td>
            </tr>
            <tr>
              <td style="padding: 4px 16px 16px; background-color: #FEF2F2; border-radius: 0 0 8px 8px; color: #1E293B; font-size: 15px;">
                ${reason}
              </td>
            </tr>
          </table>
          <p style="color: #1E293B; font-size: 15px; line-height: 1.6;">
            O painel do estabelecimento ficará indisponível e clientes não
            conseguirão visualizar ou realizar pedidos. Diferente de uma
            suspensão temporária, esta conta só volta a funcionar após um
            administrador da plataforma iniciar o processo de reativação.
          </p>
        </div>
      </div>
    </div>
  `;
}
