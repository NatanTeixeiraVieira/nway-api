type BuildOrderCanceledBySuspensionEmailProps = {
  customerName: string;
  orderNumber: number;
};

export function buildOrderCanceledBySuspensionEmail({
  customerName,
  orderNumber,
}: BuildOrderCanceledBySuspensionEmailProps): string {
  return `
    <div style="font-family: Arial, Helvetica, sans-serif; background-color: #F4F5F7; padding: 32px 16px;">
      <div style="max-width: 480px; margin: 0 auto; background-color: #FFFFFF; border-radius: 12px; overflow: hidden; border: 1px solid #E5E7EB;">
        <div style="background-color: #DC2626; padding: 24px 32px;">
          <h1 style="margin: 0; color: #FFFFFF; font-size: 20px;">Pedido cancelado</h1>
        </div>
        <div style="padding: 32px;">
          <p style="color: #1E293B; font-size: 15px; line-height: 1.6;">Olá, ${customerName},</p>
          <p style="color: #1E293B; font-size: 15px; line-height: 1.6;">
            Seu pedido <strong>#${orderNumber}</strong> foi cancelado porque o
            estabelecimento está temporariamente indisponível na plataforma.
          </p>
          <p style="color: #1E293B; font-size: 15px; line-height: 1.6;">
            Nenhum valor foi cobrado por meio da plataforma para este pedido.
            Pedimos desculpas pelo transtorno.
          </p>
        </div>
      </div>
    </div>
  `;
}
