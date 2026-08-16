type BuildEstablishmentReactivationRequestedEmailProps = {
  establishmentName: string;
  confirmUrl: string;
};

export function buildEstablishmentReactivationRequestedEmail({
  establishmentName,
  confirmUrl,
}: BuildEstablishmentReactivationRequestedEmailProps): string {
  return `
    <div style="font-family: Arial, Helvetica, sans-serif; background-color: #F4F5F7; padding: 32px 16px;">
      <div style="max-width: 520px; margin: 0 auto; background-color: #FFFFFF; border-radius: 12px; overflow: hidden; border: 1px solid #E5E7EB;">
        <div style="background-color: #2563EB; padding: 24px 32px;">
          <h1 style="margin: 0; color: #FFFFFF; font-size: 20px;">Confirme a reativação da sua conta</h1>
        </div>
        <div style="padding: 32px;">
          <p style="color: #1E293B; font-size: 15px; line-height: 1.6;">Olá,</p>
          <p style="color: #1E293B; font-size: 15px; line-height: 1.6;">
            Um administrador da plataforma NWay iniciou o processo de
            reativação do estabelecimento <strong>${establishmentName}</strong>.
            Para retomar o uso da plataforma, confirme abaixo — a cobrança
            será retomada automaticamente no método de pagamento que já
            estava cadastrado.
          </p>
          <table style="width: 100%; border-collapse: collapse; margin: 24px 0;">
            <tr>
              <td style="padding: 16px; background-color: #EFF6FF; border-radius: 8px; text-align: center;">
                <a href="${confirmUrl}" style="color: #2563EB; font-size: 15px; font-weight: bold; text-decoration: none;">
                  Sim, quero voltar a usar a plataforma
                </a>
              </td>
            </tr>
          </table>
          <p style="color: #1E293B; font-size: 15px; line-height: 1.6;">
            Este link é de uso único e expira em 7 dias. Se a cobrança
            automática não puder ser processada, você será direcionado para
            atualizar o método de pagamento.
          </p>
        </div>
      </div>
    </div>
  `;
}
