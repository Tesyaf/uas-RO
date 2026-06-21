/**
 * haversine.js
 * Formula Haversine untuk menghitung jarak antara dua koordinat geografis.
 * Digunakan untuk menghitung bobot edge (jarak) antar node TSP.
 *
 * Mata Kuliah: Riset Operasi
 * Tim: Muhammad Alif Abrar (2317051017), Yusuf Herlian Ananta Ril (2317051083)
 */

/**
 * Menghitung jarak antara dua titik koordinat di permukaan bumi
 * menggunakan formula Haversine.
 *
 * d = 2R · arcsin( √( sin²(Δφ/2) + cos(φ₁)·cos(φ₂)·sin²(Δλ/2) ) )
 *
 * @param {number} lat1 - Latitude titik 1 (derajat)
 * @param {number} lon1 - Longitude titik 1 (derajat)
 * @param {number} lat2 - Latitude titik 2 (derajat)
 * @param {number} lon2 - Longitude titik 2 (derajat)
 * @returns {number} Jarak dalam kilometer
 */
function haversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Radius bumi rata-rata (km)
  const toRad = (deg) => deg * (Math.PI / 180);

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;

  const c = 2 * Math.asin(Math.sqrt(a));
  return R * c;
}

/**
 * Membangun matriks jarak lengkap (n×n) dari array node.
 *
 * @param {Array<{id: number, lat: number, lng: number}>} nodes
 * @returns {number[][]} distMatrix[i][j] = jarak node i ke node j (km)
 */
function buildDistanceMatrix(nodes) {
  const n = nodes.length;
  const matrix = Array.from({ length: n }, () => Array(n).fill(0));

  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const d = haversineDistance(
        nodes[i].lat,
        nodes[i].lng,
        nodes[j].lat,
        nodes[j].lng
      );
      matrix[i][j] = d;
      matrix[j][i] = d;
    }
  }

  return matrix;
}
