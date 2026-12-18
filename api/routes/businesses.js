const { json } = require('../utils/http');
const stock = require('../../db/stock.json');
const { rankSuppliers } = require('../../matching/rank');

function handleBusinessRoutes(req, res, url, businessService) {
  if (req.method === 'GET' && url.pathname === '/api/catalog') {
    const factory = businessService.getBusinessById('factory-1');
    const suppliers = rankSuppliers(businessService.listSuppliers(), factory.location, 60);
    const parts = stock.flatMap(({ id, supplierId, partName, quantity }) => {
      const supplier = suppliers.find(s => s.id === supplierId);
      if (!supplier) return [];
      const { name, distanceKm, verified, location, type } = supplier;
      return [{ id, category: id.split('-')[1], partName, quantity,
        supplier: { id: supplierId, name, distanceKm, verified, location, type } }];
    });
    json(res, 200, { origin: factory.location, parts });
    return true;
  }
  if (req.method === 'GET' && url.pathname === '/api/businesses') {
    json(res, 200, businessService.listBusinesses());
    return true;
  }
  return false;
}

module.exports = { handleBusinessRoutes };
