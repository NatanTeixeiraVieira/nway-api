import { Status } from '@/core/order/status/domain/entities/status.aggregate';
import { StatusErrorCode } from '@/core/order/status/domain/errors/code/status-error-code';
import { Id } from '@/shared/domain/vos/id.vo';

describe('Status aggregate unit tests', () => {
  describe('update', () => {
    it('should reject renaming a system-protected status', () => {
      const systemStatus = Status.createSystemStatus({
        establishmentId: Id.ensure(),
        createdBy: Id.ensure(),
        name: 'Pedido Confirmado',
        description: 'Status padrão do sistema.',
        color: '#22C55E',
        allowCancellation: true,
      });

      systemStatus.update({
        name: 'Novo Nome',
        description: 'Status padrão do sistema.',
        color: '#22C55E',
        allowCancellation: true,
        updatedBy: Id.ensure(),
      });

      expect(systemStatus.hasErrors()).toBe(true);
      expect(systemStatus.notification.toJSON()).toContainEqual({
        name: [StatusErrorCode.SYSTEM_STATUS_NAME_CANNOT_BE_CHANGED],
      });
      expect(systemStatus.name).toBe('Pedido Confirmado');
    });

    it('should allow updating other fields of a system-protected status while keeping its name', () => {
      const systemStatus = Status.createSystemStatus({
        establishmentId: Id.ensure(),
        createdBy: Id.ensure(),
        name: 'Pedido Confirmado',
        description: 'Status padrão do sistema.',
        color: '#22C55E',
        allowCancellation: true,
      });

      systemStatus.update({
        name: 'Pedido Confirmado',
        description: 'Nova descrição.',
        color: '#3B82F6',
        allowCancellation: false,
        updatedBy: Id.ensure(),
      });

      expect(systemStatus.hasErrors()).toBe(false);
      expect(systemStatus.description).toBe('Nova descrição.');
      expect(systemStatus.color.value).toBe('#3B82F6');
      expect(systemStatus.allowCancellation).toBe(false);
    });

    it('should reject renaming the final (delivered) status', () => {
      const finalStatus = Status.createFinalStatus({
        establishmentId: Id.ensure(),
        createdBy: Id.ensure(),
        name: 'Entregue',
        description: 'Seu pedido foi entregue',
        color: '#0EA5E9',
        allowCancellation: false,
      });

      finalStatus.update({
        name: 'Novo Nome',
        description: 'Seu pedido foi entregue',
        color: '#0EA5E9',
        allowCancellation: false,
        updatedBy: Id.ensure(),
      });

      expect(finalStatus.hasErrors()).toBe(true);
      expect(finalStatus.notification.toJSON()).toContainEqual({
        name: [StatusErrorCode.FINAL_STATUS_NAME_CANNOT_BE_CHANGED],
      });
      expect(finalStatus.name).toBe('Entregue');
    });

    it('should allow updating other fields of the final status while keeping its name', () => {
      const finalStatus = Status.createFinalStatus({
        establishmentId: Id.ensure(),
        createdBy: Id.ensure(),
        name: 'Entregue',
        description: 'Seu pedido foi entregue',
        color: '#0EA5E9',
        allowCancellation: false,
      });

      finalStatus.update({
        name: 'Entregue',
        description: 'Nova descrição.',
        color: '#3B82F6',
        allowCancellation: false,
        updatedBy: Id.ensure(),
      });

      expect(finalStatus.hasErrors()).toBe(false);
      expect(finalStatus.description).toBe('Nova descrição.');
      expect(finalStatus.color.value).toBe('#3B82F6');
      expect(finalStatus.allowCancellation).toBe(false);
    });

    it('should force allowCancellation to false when creating the final status, regardless of input', () => {
      const finalStatus = Status.createFinalStatus({
        establishmentId: Id.ensure(),
        createdBy: Id.ensure(),
        name: 'Entregue',
        description: 'Seu pedido foi entregue',
        color: '#0EA5E9',
        allowCancellation: true,
      });

      expect(finalStatus.allowCancellation).toBe(false);
    });

    it('should reject enabling cancellation on the final status', () => {
      const finalStatus = Status.createFinalStatus({
        establishmentId: Id.ensure(),
        createdBy: Id.ensure(),
        name: 'Entregue',
        description: 'Seu pedido foi entregue',
        color: '#0EA5E9',
        allowCancellation: false,
      });

      finalStatus.update({
        name: 'Entregue',
        description: 'Seu pedido foi entregue',
        color: '#0EA5E9',
        allowCancellation: true,
        updatedBy: Id.ensure(),
      });

      expect(finalStatus.hasErrors()).toBe(true);
      expect(finalStatus.notification.toJSON()).toContainEqual({
        allowCancellation: [
          StatusErrorCode.FINAL_STATUS_CANCELLATION_CANNOT_BE_CHANGED,
        ],
      });
      expect(finalStatus.allowCancellation).toBe(false);
    });

    it('should allow renaming a regular (non-system) status', () => {
      const status = Status.create({
        establishmentId: Id.ensure(),
        createdBy: Id.ensure(),
        name: 'Em preparo',
        description: 'Pedido em preparo.',
        color: '#F59E0B',
        allowCancellation: false,
      });

      status.update({
        name: 'Saiu para entrega',
        description: 'Pedido em preparo.',
        color: '#F59E0B',
        allowCancellation: false,
        updatedBy: Id.ensure(),
      });

      expect(status.hasErrors()).toBe(false);
      expect(status.name).toBe('Saiu para entrega');
    });
  });
});
