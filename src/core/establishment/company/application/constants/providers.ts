export const EstablishmentProviders = {
  ESTABLISHMENT_REPOSITORY: 'EstablishmentRepository',
  ACTIVATE_ESTABLISHMENT_SERVICE: 'ActivateEstablishmentService',
  ESTABLISHMENT_QUERY: 'EstablishmentQuery',
  PUBLISH_ESTABLISHMENT_REGISTERED_IN_QUEUE_HANDLER:
    'PublishEstablishmentRegisteredInQueueHandler',
  FIND_ESTABLISHMENT_ADMIN_EMAIL_SERVICE: 'FindEstablishmentAdminEmailService',
  COMPLETE_ESTABLISHMENT_REACTIVATION_SERVICE:
    'CompleteEstablishmentReactivationService',
  PENDING_ORDERS_QUERY: 'PendingOrdersQuery',
} as const;
