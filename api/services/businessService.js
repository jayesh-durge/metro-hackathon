const { businesses: defaultBusinesses } = require('../../db/seed');

function cloneBusiness(business) {
  if (!business || typeof business !== 'object') return null;
  const copy = {
    ...business,
    location:
      business.location && typeof business.location === 'object'
        ? { ...business.location }
        : business.location,
  };
  if (Array.isArray(business.stock)) {
    copy.stock = business.stock.map((item) =>
      item && typeof item === 'object' ? { ...item } : item
    );
  }
  return copy;
}

function createBusinessService(sourceBusinesses = defaultBusinesses) {
  const catalog = Array.isArray(sourceBusinesses) ? sourceBusinesses : [];

  return {
    listBusinesses() {
      return catalog.map(cloneBusiness);
    },

    listSuppliers() {
      return catalog.filter((item) => item && item.type !== 'factory').map(cloneBusiness);
    },

    getBusinessById(id) {
      const found = catalog.find((item) => item && item.id === id);
      return found ? cloneBusiness(found) : null;
    },

    getSupplierById(id) {
      const found = catalog.find(
        (item) => item && item.id === id && item.type !== 'factory'
      );
      return found ? cloneBusiness(found) : null;
    },
  };
}

module.exports = {
  createBusinessService,
  cloneBusiness,
};
