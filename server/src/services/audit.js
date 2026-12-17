'use strict';

const { AUDIT_EVENT_UID } = require('../utils/constants');

module.exports = ({ strapi }) => ({
  async log({ eventType, operationDocumentId = null, adminUserId, metadata = {}, ip = null }) {
    const data = { eventType, adminUserId, metadata, ip };
    if (operationDocumentId) data.operation = operationDocumentId;
    return strapi.documents(AUDIT_EVENT_UID).create({ data });
  },
});