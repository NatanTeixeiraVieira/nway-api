type BuildEstablishmentSuspensionRemovedEmailProps = {
  establishmentName: string;
  reactivationReason: string;
};

export function buildEstablishmentSuspensionRemovedEmail({
  establishmentName,
  reactivationReason,
}: BuildEstablishmentSuspensionRemovedEmailProps): string {
  return `
    <div style="font-family: Arial, Helvetica, sans-serif; background-color: #F4F5F7; padding: 32px 16px;">
      <div style="max-width: 520px; margin: 0 auto; background-color: #FFFFFF; border-radius: 12px; overflow: hidden; border: 1px solid #E5E7EB;">
        <div style="background-color: #2563EB; padding: 24px 32px;">
          <h1 style="margin: 0; color: #FFFFFF; font-size: 20px;">Sua conta foi reativada</h1>
        </div>
        <div style="padding: 32px;">
          <p style="color: #1E293B; font-size: 15px; line-height: 1.6;">Olá,</p>
          <p style="color: #1E293B; font-size: 15px; line-height: 1.6;">
            A suspensão do estabelecimento <strong>${establishmentName}</strong> foi
            <strong>removida manualmente</strong> por um administrador da
            plataforma NWay. Sua conta já está ativa novamente.
          </p>
          <table style="width: 100%; border-collapse: collapse; margin: 24px 0;">
            <tr>
              <td style="padding: 12px 16px; background-color: #EFF6FF; border-radius: 8px 8px 0 0; color: #1D4ED8; font-size: 13px; font-weight: bold;">
                Mensagem do administrador
              </td>
            </tr>
            <tr>
              <td style="padding: 4px 16px 16px; background-color: #EFF6FF; border-radius: 0 0 8px 8px; color: #1E293B; font-size: 15px;">
                ${reactivationReason}
              </td>
            </tr>
          </table>
          <p style="color: #1E293B; font-size: 15px; line-height: 1.6;">
            O painel do estabelecimento e sua página pública já estão
            disponíveis normalmente.
          </p>
        </div>
      </div>
    </div>
  `;
}
