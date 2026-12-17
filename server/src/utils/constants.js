'use strict';

const OPERATION_UID = 'plugin::content-ops.operation';
const OPERATION_ITEM_UID = 'plugin::content-ops.operation-item';
const SNAPSHOT_UID = 'plugin::content-ops.snapshot';
const AUDIT_EVENT_UID = 'plugin::content-ops.audit-event';
const TEMPLATE_UID = 'plugin::content-ops.operation-template';
const SCHEDULED_UID = 'plugin::content-ops.scheduled-operation';

const DENY_FIELD_NAMES = new Set(['password', 'hash', 'token', 'resetPasswordToken', 'confirmationToken', 'accessToken', 'refreshToken', 'secret']);
const DENY_FIELD_TYPES = new Set(['password']);
const SYSTEM_FIELD_NAMES = new Set(['id', 'documentId', 'createdAt', 'updatedAt', 'publishedAt', 'createdBy', 'updatedBy', 'locale', 'localizations']);
const ALLOWED_FILTER_OPS = new Set(['$eq', '$eqi', '$ne', '$nei', '$lt', '$lte', '$gt', '$gte', '$in', '$notIn', '$contains', '$notContains', '$containsi', '$notContainsi', '$startsWith', '$endsWith', '$null', '$notNull']);
const TERMINAL_STATUSES = new Set(['completed', 'partially_failed', 'failed', 'cancelled', 'rolled_back']);
const MUTABLE_OPERATION_STATUSES = new Set(['draft', 'validated', 'previewed']);

module.exports = {
  OPERATION_UID,
  OPERATION_ITEM_UID,
  SNAPSHOT_UID,
  AUDIT_EVENT_UID,
  TEMPLATE_UID,
  SCHEDULED_UID,
  DENY_FIELD_NAMES,
  DENY_FIELD_TYPES,
  SYSTEM_FIELD_NAMES,
  ALLOWED_FILTER_OPS,
  TERMINAL_STATUSES,
  MUTABLE_OPERATION_STATUSES,
};