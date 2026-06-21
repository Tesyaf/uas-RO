/**
 * kruskal.js
 * Implementasi algoritma Kruskal untuk membangun Minimum Spanning Tree (MST).
 * Menggunakan struktur data Union-Find (Disjoint Set Union) dengan
 * path compression dan union by rank.
 *
 * Mata Kuliah: Riset Operasi
 * Tim: Muhammad Alif Abrar (2317051017), Yusuf Herlian Ananta Ril (2317051083)
 */

/**
 * Union-Find (Disjoint Set Union)
 * Digunakan untuk mendeteksi siklus saat membangun MST.
 *
 * Kompleksitas: O(α(n)) per operasi (hampir konstan) dengan
 * path compression + union by rank.
 */
class UnionFind {
  /**
   * @param {number} n - Jumlah elemen (node)
   */
  constructor(n) {
    this.parent = Array.from({ length: n }, (_, i) => i);
    this.rank = Array(n).fill(0);
  }

  /**
   * Temukan root dari elemen x (dengan path compression).
   * @param {number} x
   * @returns {number} Root dari x
   */
  find(x) {
    if (this.parent[x] !== x) {
      this.parent[x] = this.find(this.parent[x]); // path compression
    }
    return this.parent[x];
  }

  /**
   * Gabungkan dua himpunan yang mengandung x dan y.
   * @param {number} x
   * @param {number} y
   * @returns {boolean} true jika berhasil digabung (berbeda himpunan),
   *                    false jika sudah satu himpunan (akan membentuk siklus)
   */
  union(x, y) {
    const rootX = this.find(x);
    const rootY = this.find(y);

    if (rootX === rootY) return false; // Sudah terhubung → siklus

    // Union by rank
    if (this.rank[rootX] < this.rank[rootY]) {
      this.parent[rootX] = rootY;
    } else if (this.rank[rootX] > this.rank[rootY]) {
      this.parent[rootY] = rootX;
    } else {
      this.parent[rootY] = rootX;
      this.rank[rootX]++;
    }

    return true;
  }

  /**
   * Cek apakah dua elemen berada dalam himpunan yang sama.
   * @param {number} x
   * @param {number} y
   * @returns {boolean}
   */
  connected(x, y) {
    return this.find(x) === this.find(y);
  }
}

/**
 * Membangun daftar semua edge dari graf lengkap Kₙ.
 * Setiap pasang node (i, j) menghasilkan satu edge.
 *
 * @param {Array<{id: number, lat: number, lng: number}>} nodes
 * @param {number[][]} distMatrix - Matriks jarak dari buildDistanceMatrix()
 * @returns {Array<{from: number, to: number, weight: number}>} Daftar edge diurutkan ascending
 */
function buildEdges(nodes, distMatrix) {
  const edges = [];
  const n = nodes.length;

  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      edges.push({
        from: i,
        to: j,
        weight: distMatrix[i][j],
      });
    }
  }

  // Urutkan dari bobot terkecil ke terbesar (greedy Kruskal)
  edges.sort((a, b) => a.weight - b.weight);

  return edges;
}

/**
 * Algoritma Kruskal — membangun MST dari daftar edge yang sudah diurutkan.
 *
 * Langkah:
 * 1. Urutkan semua edge ascending berdasarkan bobot.
 * 2. Iterasi edge; tambahkan ke MST jika tidak membentuk siklus (Union-Find).
 * 3. Hentikan saat MST memiliki (n-1) edge.
 *
 * Kompleksitas: O(E log E), E = n(n-1)/2 untuk graf lengkap.
 *
 * @param {Array<{id: number, lat: number, lng: number}>} nodes
 * @param {number[][]} distMatrix - Matriks jarak
 * @returns {{
 *   mstEdges: Array<{from: number, to: number, weight: number}>,
 *   totalWeight: number,
 *   steps: Array<{edge: object, accepted: boolean, reason: string}>
 * }}
 */
function kruskal(nodes, distMatrix) {
  const n = nodes.length;
  const uf = new UnionFind(n);
  const allEdges = buildEdges(nodes, distMatrix);
  const mstEdges = [];
  const steps = [];
  let totalWeight = 0;

  for (const edge of allEdges) {
    if (mstEdges.length === n - 1) break; // MST sudah lengkap

    const accepted = uf.union(edge.from, edge.to);

    steps.push({
      edge: { ...edge },
      accepted,
      reason: accepted
        ? `Edge (${edge.from + 1}→${edge.to + 1}) diterima — tidak membentuk siklus`
        : `Edge (${edge.from + 1}→${edge.to + 1}) ditolak — membentuk siklus`,
    });

    if (accepted) {
      mstEdges.push(edge);
      totalWeight += edge.weight;
    }
  }

  return { mstEdges, totalWeight, steps };
}
