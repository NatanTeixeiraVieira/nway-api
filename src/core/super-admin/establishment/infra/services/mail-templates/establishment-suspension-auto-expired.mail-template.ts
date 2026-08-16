type BuildEstablishmentSuspensionAutoExpiredEmailProps = {
  establishmentName: string;
};

export function buildEstablishmentSuspensionAutoExpiredEmail({
  establishmentName,
}: BuildEstablishmentSuspensionAutoExpiredEmailProps): string {
  return `
    <div style="font-family: Arial, Helvetica, sans-serif; background-color: #F4F5F7; padding: 32px 16px;">
      <div style="max-width: 520px; margin: 0 auto; background-color: #FFFFFF; border-radius: 12px; overflow: hidden; border: 1px solid #E5E7EB;">
        <div style="background-color: #16A34A; padding: 24px 32px;">
          <h1 style="margin: 0; color: #FFFFFF; font-size: 20px;">Sua conta foi reativada</h1>
        </div>
        <div style="padding: 32px;">
          <p style="color: #1E293B; font-size: 15px; line-height: 1.6;">Olá,</p>
          <p style="color: #1E293B; font-size: 15px; line-height: 1.6;">
            O período de suspensão do estabelecimento
            <strong>${establishmentName}</strong> chegou ao fim e a conta foi
            <strong>reativada automaticamente</strong> pela plataforma NWay.
          </p>
          <p style="color: #1E293B; font-size: 15px; line-height: 1.6;">
            Isso não foi uma decisão pontual de um administrador — a
            reativação aconteceu automaticamente porque o prazo definido na
            suspensão terminou. O painel do estabelecimento e sua página
            pública já estão disponíveis normalmente.
          </p>
        </div>
      </div>
    </div>
  `;
}
