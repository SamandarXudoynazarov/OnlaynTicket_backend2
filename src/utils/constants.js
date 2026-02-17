const ROLES = {
  USER: 'user',
  ORGANIZER: 'organizer',
  ADMIN: 'admin',
};

const EVENT_STATUS = {
  DRAFT: 'draft',
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  CANCELLED: 'cancelled',
  ENDED: 'ended',
};

const ORDER_STATUS = {
  CREATED: 'created',
  PENDING_PAYMENT: 'pending_payment',
  PAID: 'paid',
  FAILED: 'failed',
  REFUNDED: 'refunded',
};

const TICKET_STATUS = {
  VALID: 'valid',
  USED: 'used',
  REFUNDED: 'refunded',
  CANCELLED: 'cancelled',
};

module.exports = { ROLES, EVENT_STATUS, ORDER_STATUS, TICKET_STATUS };
