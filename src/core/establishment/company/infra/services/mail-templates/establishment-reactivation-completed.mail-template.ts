type BuildEstablishmentReactivationCompletedEmailProps = {
  establishmentName: string;
};

export function buildEstablishmentReactivationCompletedEmail({
  establishmentName,
}: BuildEstablishmentReactivationCompletedEmailProps): string {
  return `
    <div style="font-family: Arial, Helvetica, sans-serif; background-color: #F4F5F7; padding: 32px 16px;">
      <div style="max-width: 520px; margin: 0 auto; background-color: #FFFFFF; border-radius: 12px; overflow: hidden; border: 1px solid #E5E7EB;">
        <div style="background-color: #16A34A; padding: 24px 32px;">
          <h1 style="margin: 0; color: #FFFFFF; font-size: 20px;">Sua conta está ativa novamente</h1>
        </div>
        <div style="padding: 32px;">
          <p style="color: #1E293B; font-size: 15px; line-height: 1.6;">Olá,</p>
          <p style="color: #1E293B; font-size: 15px; line-height: 1.6;">
            A reativação do estabelecimento <strong>${establishmentName}</strong> foi
            concluída com sucesso na plataforma NWay. A cobrança foi processada
            normalmente e a conta já está <strong>ativa</strong>.
          </p>
          <p style="color: #1E293B; font-size: 15px; line-height: 1.6;">
            O painel do estabelecimento e sua página pública já estão
            disponíveis normalmente.
          </p>
        </div>
      </div>
    </div>
  `;
}
