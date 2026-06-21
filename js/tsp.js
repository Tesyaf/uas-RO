/**
 * tsp.js
 * Transformasi MST → Rute TSP (Hamiltonian Cycle)
 * menggunakan heuristik Double Tree + Eulerian Tour (Hierholzer) + Shortcutting.
 *
 * Alur:
 *   MST edges
 *     → doubleTree()   : gandakan tiap edge → graf Eulerian (semua node berderajat genap)
 *     → hierholzer()   : telusuri Eulerian Tour (tiap edge dikunjungi tepat 1x)
 *     → shortcut()     : skip node yang sudah dikunjungi → Hamiltonian Cycle
 *
 * Bound teoritis: hasil ≤ 2× bobot TSP optimal.
 *
 * Mata Kuliah: Riset Operasi
 * Tim: Muhammad Alif Abrar (2317051017), Yusuf Herlian Ananta Ril (2317051083)
 */

/**
 * Double Tree: gandakan setiap edge MST.
 * Hasilnya: setiap node memiliki derajat genap → graf menjadi Eulerian.
 *
 * @param {Array<{from: number, to: number, weight: number}>} mstEdges
 * @param {number} n - Jumlah node
 * @returns {Map<number, Array<{to: number, weight: number}>>} Adjacency list (multigraph)
 */
function doubleTree(mstEdges, n) {
  // Bangun adjacency list sebagai Map<nodeId, [{to, weight}]>
  const graph = new Map();

  for (let i = 0; i < n; i++) {
    graph.set(i, []);
  }

  for (const { from, to, weight } of mstEdges) {
    // Edge asli
    graph.get(from).push({ to, weight });
    graph.get(to).push({ to: from, weight });

    // Edge duplikat (Double Tree)
    graph.get(from).push({ to, weight });
    graph.get(to).push({ to: from, weight });
  }

  return graph;
}

/**
 * Algoritma Hierholzer: menemukan Eulerian Tour dari multigraph.
 * Setiap edge dikunjungi tepat satu kali.
 *
 * Syarat: Semua node berderajat genap (dijamin setelah doubleTree()).
 *
 * Implementasi iteratif menggunakan stack untuk menghindari stack overflow
 * pada graf besar.
 *
 * @param {Map<number, Array<{to: number, weight: number}>>} graph - Adjacency list (multigraph)
 * @param {number} start - Node awal
 * @returns {number[]} Urutan node dalam Eulerian Tour
 */
function hierholzer(graph, start) {
  // Salin adjacency list agar tidak memodifikasi asli
  const adjCopy = new Map();
  for (const [node, neighbors] of graph.entries()) {
    adjCopy.set(node, [...neighbors]);
  }

  const stack = [start];
  const eulerTour = [];

  while (stack.length > 0) {
    const v = stack[stack.length - 1];
    const neighbors = adjCopy.get(v);

    if (neighbors && neighbors.length > 0) {
      // Ambil tetangga berikutnya dan hapus edge yang digunakan
      const { to } = neighbors.pop();

      // Hapus edge balik juga (undirected graph)
      const backNeighbors = adjCopy.get(to);
      if (backNeighbors) {
        const backIdx = backNeighbors.findIndex((e) => e.to === v);
        if (backIdx !== -1) {
          backNeighbors.splice(backIdx, 1);
        }
      }

      stack.push(to);
    } else {
      // Tidak ada tetangga → masukkan ke tour
      eulerTour.push(stack.pop());
    }
  }

  return eulerTour.reverse();
}

/**
 * Shortcutting: ubah Eulerian Tour menjadi Hamiltonian Cycle.
 * Prinsip: skip node yang sudah pernah dikunjungi, langsung lompat ke node baru.
 * Node pertama ditambahkan lagi di akhir untuk menutup siklus.
 *
 * @param {number[]} eulerTour - Hasil hierholzer()
 * @returns {number[]} Hamiltonian Cycle (urutan node, node[0] === node[last])
 */
function shortcut(eulerTour) {
  const visited = new Set();
  const hamCycle = [];

  for (const node of eulerTour) {
    if (!visited.has(node)) {
      visited.add(node);
      hamCycle.push(node);
    }
  }

  // Tutup siklus: kembali ke titik awal
  if (hamCycle.length > 0) {
    hamCycle.push(hamCycle[0]);
  }

  return hamCycle;
}

/**
 * Hitung total jarak siklus (Hamiltonian Cycle).
 *
 * @param {number[]} cycle - Array id node (node terakhir == node pertama)
 * @param {number[][]} distMatrix - Matriks jarak
 * @returns {number} Total jarak dalam km
 */
function calcTourDistance(cycle, distMatrix) {
  let total = 0;
  for (let i = 0; i < cycle.length - 1; i++) {
    total += distMatrix[cycle[i]][cycle[i + 1]];
  }
  return total;
}

/**
 * Orchestrator TSP: jalankan seluruh pipeline dari MST ke Hamiltonian Cycle.
 *
 * Pipeline:
 *   nodes → Kruskal MST → Double Tree → Hierholzer → Shortcutting → TSP Route
 *
 * @param {Array<{id: number, lat: number, lng: number}>} nodes
 * @param {number[][]} distMatrix - Matriks jarak (dari buildDistanceMatrix)
 * @returns {{
 *   mstResult: object,           // Output kruskal()
 *   eulerTour: number[],         // Output hierholzer()
 *   hamCycle: number[],          // Output shortcut() — Hamiltonian Cycle
 *   tspDistance: number,         // Total jarak rute TSP (km)
 *   tourDetails: object          // Detail untuk UI
 * }}
 */
function solveTSP(nodes, distMatrix) {
  const n = nodes.length;

  // 1. Kruskal → MST
  const mstResult = kruskal(nodes, distMatrix);
  const { mstEdges, totalWeight: mstDistance } = mstResult;

  // 2. Double Tree → Eulerian multigraph
  const eulerGraph = doubleTree(mstEdges, n);

  // 3. Hierholzer → Eulerian Tour
  const eulerTour = hierholzer(eulerGraph, 0);

  // 4. Shortcutting → Hamiltonian Cycle
  const hamCycle = shortcut(eulerTour);

  // 5. Hitung total jarak TSP
  const tspDistance = calcTourDistance(hamCycle, distMatrix);

  // Detail urutan kunjungan (1-indexed untuk tampilan)
  const visitOrder = hamCycle.map((idx) => idx + 1);

  return {
    mstResult,
    eulerTour,
    hamCycle,
    tspDistance,
    mstDistance,
    tourDetails: {
      visitOrder,
      nodeCount: n,
      mstEdgeCount: mstEdges.length,
      ratio: tspDistance / mstDistance,
    },
  };
}
