function distanceKm(a, b) {
  const rad = (n) => n * Math.PI / 180;
  const dLat = rad(b.lat - a.lat), dLon = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}
function rankSuppliers(suppliers, origin, radiusKm = 15) {
  return suppliers.map((supplier) => ({ ...supplier, distanceKm: Number(distanceKm(origin, supplier.location).toFixed(1)) }))
    .filter((supplier) => supplier.distanceKm <= radiusKm).sort((a, b) => a.distanceKm - b.distanceKm);
}
module.exports = { distanceKm, rankSuppliers };
