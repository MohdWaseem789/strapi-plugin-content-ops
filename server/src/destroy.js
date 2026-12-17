'use strict';

module.exports = ({ strapi }) => {
  strapi.plugin('content-ops').service('jobRunner')?.stop?.();
};