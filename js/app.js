/**
 * app.js
 * Aplikasi utama: inisialisasi Leaflet JS, event handler, render visualisasi,
 * dan integrasi dengan algoritma TSP Kruskal.
 *
 * Mata Kuliah: Riset Operasi
 * Tim: Muhammad Alif Abrar (2317051017), Yusuf Herlian Ananta Ril (2317051083)
 */

// ============================================================
// STATE GLOBAL
// ============================================================
let nodes = []; // Array<{id, lat, lng}>
let markers = []; // Leaflet marker objects
let mstPolylines = []; // Leaflet polyline (abu-abu, MST)
let tspPolyline = null; // Leaflet polyline (cobalt, rute TSP)
let distMatrix = []; // Matriks jarak n×n
let isSolved = false;
let showMst = true;
let showTsp = true;

// ============================================================
// INISIALISASI LEAFLET MAP
// ============================================================
const map = L.map("map", {
  center: [-5.3971, 105.2668], // Fokus Lampung (Bandar Lampung)
  zoom: 12,
  zoomControl: false,
  doubleClickZoom: false,
});

// Custom zoom control di kanan bawah
L.control.zoom({ position: "bottomright" }).addTo(map);

// Basemap: OpenStreetMap Standard (Menampilkan detail toko, gedung, POI, jalan secara lengkap)
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution:
    '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  maxZoom: 19,
}).addTo(map);

// ============================================================
// CUSTOM MARKER ICON
// ============================================================
function createNodeIcon(number, isStart = false) {
  if (isStart) {
    return L.divIcon({
      html: `
        <svg xmlns="http://www.w3.org/2000/svg" width="34" height="44" viewBox="0 0 34 44">
          <ellipse cx="17" cy="42" rx="6.5" ry="2.5" fill="rgba(15,23,42,0.2)"/>
          <path d="M17 2C10.373 2 5 7.373 5 14c0 8.5 12 28 12 28S29 22.5 29 14C29 7.373 23.627 2 17 2z"
                fill="#EF4444" stroke="#DC2626" stroke-width="1.2"/>
          <circle cx="17" cy="14" r="8" fill="#FFFFFF"/>
          <text x="17" y="18" text-anchor="middle"
                font-family="Inter, sans-serif" font-size="10" font-weight="800"
                fill="#DC2626">S</text>
        </svg>`,
      className: '',
      iconSize: [34, 44],
      iconAnchor: [17, 44],
      popupAnchor: [0, -46]
    });
  } else {
    return L.divIcon({
      html: `
        <svg xmlns="http://www.w3.org/2000/svg" width="30" height="38" viewBox="0 0 30 38">
          <ellipse cx="15" cy="36.5" rx="5.5" ry="2" fill="rgba(15,23,42,0.18)"/>
          <path d="M15 1.5C9.201 1.5 4.5 6.201 4.5 12c0 7.5 10.5 24 10.5 24S25.5 19.5 25.5 12C25.5 6.201 20.799 1.5 15 1.5z"
                fill="#F59E0B" stroke="#D97706" stroke-width="1.2"/>
          <circle cx="15" cy="12" r="6.5" fill="#FFFFFF"/>
          <text x="15" y="15.5" text-anchor="middle"
                font-family="Inter, sans-serif" font-size="8" font-weight="700"
                fill="#92400E">${number}</text>
        </svg>`,
      className: '',
      iconSize: [30, 38],
      iconAnchor: [15, 38],
      popupAnchor: [0, -40]
    });
  }
}
// ============================================================
// POPUP KONTEN NODE
// ============================================================
function nodePopupContent(number, lat, lng, name, isStart = false) {
  return `
    <div style="
      font-family: Inter, sans-serif;
      min-width: 160px;
    ">
      <div style="
        display: flex; align-items: center; gap: 8px;
        margin-bottom: 8px;
        padding-bottom: 8px;
        border-bottom: 1px solid #E2E8F0;
      ">
        <span style="
          width: 26px; height: 26px; border-radius: 50%;
          background: ${isStart ? '#EF4444' : '#F59E0B'};
          display: flex; align-items: center; justify-content: center;
          font-size: 11px; font-weight: 700; color: white;
          flex-shrink: 0;
        ">${isStart ? 'S' : number}</span>
        <div>
          <div style="font-size:12px; font-weight:700; color:#0F172A;">
            ${name}
          </div>
          ${isStart ? '<div style="font-size:10px; color:#64748B;">Titik awal & akhir rute</div>' : ''}
        </div>
      </div>
      <div style="
        font-family: JetBrains Mono, monospace;
        font-size: 10px;
        color: #2563EB;
        background: #F7F9FC;
        padding: 6px 8px;
        border-radius: 6px;
        border: 1px solid #E2E8F0;
        line-height: 2;
      ">
        LAT&nbsp; ${lat.toFixed(6)}<br>
        LNG&nbsp; ${lng.toFixed(6)}
      </div>
    </div>
  `;
}

// ============================================================
// HELPER: TAMBAH NODE KE STATE DAN PETA
// ============================================================
function addNode(lat, lng) {
  const id = nodes.length;
  const isStart = id === 0;
  const number = id + 1;
  const defaultName = isStart ? "Start Node" : `Titik ${number}`;

  const name = prompt("Masukkan nama tempat:", defaultName);
  if (name === null) return; // User clicked Cancel
  const finalName = name.trim() !== "" ? name : defaultName;

  nodes.push({ id, lat, lng, name: finalName });

  const marker = L.marker([lat, lng], {
    icon: createNodeIcon(number, isStart),
    draggable: false,
  }).addTo(map);

  // Tooltip saat hover (Clean Style)
  marker.bindTooltip(`
    <div style="
      background: #FFFFFF;
      border: 1px solid #E2E8F0;
      border-radius: 8px;
      padding: 8px 12px;
      font-family: Inter, sans-serif;
      box-shadow: 0 4px 12px rgba(15,23,42,0.12);
      min-width: 140px;
    ">
      <div style="font-size:12px; font-weight:700; color:#0F172A; margin-bottom:4px;">
        ${finalName}
      </div>
      <div style="
        font-family: 'JetBrains Mono', monospace;
        font-size: 10px;
        color: #2563EB;
        line-height: 1.8;
        background: #F7F9FC;
        padding: 4px 6px;
        border-radius: 4px;
      ">
        ${lat.toFixed(6)}<br>${lng.toFixed(6)}
      </div>
    </div>
  `, { className: 'tooltip-clean', direction: 'top', offset: [0, isStart ? -42 : -38] });

  // Popup saat diklik
  marker.bindPopup(nodePopupContent(number, lat, lng, finalName, isStart));

  markers.push(marker);
  distMatrix = buildDistanceMatrix(nodes);

  updateUI();
}

// ============================================================
// EVENT: DOUBLE KLIK PETA → SALIN KOORDINAT KE INPUT MANUAL
// ============================================================
map.on("dblclick", function (e) {
  if (isSolved) {
    showToast("Reset terlebih dahulu sebelum menambah titik baru.", "warning");
    return;
  }
  const { lat, lng } = e.latlng;
  
  const nameInput = document.getElementById("input-name");
  const latInput = document.getElementById("input-lat");
  const lngInput = document.getElementById("input-lng");
  
  latInput.value = lat.toFixed(6);
  lngInput.value = lng.toFixed(6);
  
  // Berikan fokus ke input nama agar user tinggal mengetik nama tempat
  nameInput.focus();
  
  showToast("Koordinat disalin ke form manual!", "success");
});

// ============================================================
// TOMBOL: SOLVE TSP
// ============================================================
document.getElementById("btn-solve").addEventListener("click", function () {
  if (nodes.length < 3) {
    showToast("Tambahkan minimal 3 titik di peta terlebih dahulu.", "error");
    return;
  }

  // Loading state
  this.classList.add("loading");
  this.disabled = true;

  // Jalankan algoritma (sedikit delay untuk efek visual)
  setTimeout(() => {
    try {
      clearRoutes();

      const result = solveTSP(nodes, distMatrix);
      renderMST(result.mstResult.mstEdges);
      renderTSPRoute(result.hamCycle);
      updateResultPanel(result);
      renderStepsTable(result.mstResult.steps, result.eulerTour, result.hamCycle);

      isSolved = true;
      document.getElementById("btn-solve").style.display = "none";
      document.getElementById("btn-reset").style.display = "flex";
      showToast("TSP berhasil diselesaikan!", "success");
    } catch (err) {
      console.error(err);
      showToast("Terjadi kesalahan saat menjalankan algoritma.", "error");
    } finally {
      this.classList.remove("loading");
      this.disabled = false;
      updateUI();
    }
  }, 200);
});

// ============================================================
// TOMBOL: RESET
// ============================================================
document.getElementById("btn-reset").addEventListener("click", function () {
  resetAll();
});

// ============================================================
// TOMBOL: TAMBAH TITIK MANUAL
// ============================================================
document.getElementById("btn-add-manual").addEventListener("click", function () {
  if (isSolved) {
    showToast("Reset terlebih dahulu sebelum menambah titik baru.", "warning");
    return;
  }

  const nameInput = document.getElementById("input-name");
  const latInput = document.getElementById("input-lat");
  const lngInput = document.getElementById("input-lng");

  const nameVal = nameInput.value.trim();
  const latVal = parseFloat(latInput.value);
  const lngVal = parseFloat(lngInput.value);

  if (isNaN(latVal) || isNaN(lngVal)) {
    showToast("Latitude dan Longitude harus berupa angka.", "error");
    return;
  }

  if (latVal < -90 || latVal > 90) {
    showToast("Latitude harus bernilai antara -90 dan 90.", "error");
    return;
  }
  if (lngVal < -180 || lngVal > 180) {
    showToast("Longitude harus bernilai antara -180 dan 180.", "error");
    return;
  }

  const id = nodes.length;
  const isStart = id === 0;
  const number = id + 1;
  const defaultName = isStart ? "Start Node" : `Titik ${number}`;
  const finalName = nameVal !== "" ? nameVal : defaultName;

  nodes.push({ id, lat: latVal, lng: lngVal, name: finalName });

  const marker = L.marker([latVal, lngVal], {
    icon: createNodeIcon(number, isStart),
    draggable: false,
  }).addTo(map);

  marker.bindTooltip(`
    <div style="
      background: #FFFFFF;
      border: 1px solid #E2E8F0;
      border-radius: 8px;
      padding: 8px 12px;
      font-family: Inter, sans-serif;
      box-shadow: 0 4px 12px rgba(15,23,42,0.12);
      min-width: 140px;
    ">
      <div style="font-size:12px; font-weight:700; color:#0F172A; margin-bottom:4px;">
        ${finalName}
      </div>
      <div style="
        font-family: 'JetBrains Mono', monospace;
        font-size: 10px;
        color: #2563EB;
        line-height: 1.8;
        background: #F7F9FC;
        padding: 4px 6px;
        border-radius: 4px;
      ">
        ${latVal.toFixed(6)}<br>${lngVal.toFixed(6)}
      </div>
    </div>
  `, { className: 'tooltip-clean', direction: 'top', offset: [0, isStart ? -42 : -38] });

  marker.bindPopup(nodePopupContent(number, latVal, lngVal, finalName, isStart));
  markers.push(marker);

  distMatrix = buildDistanceMatrix(nodes);

  // Fit map ke semua titik agar pas dengan persebaran titik yang ada (dalam kota vs antar kota)
  if (nodes.length > 0) {
    const latlngs = nodes.map((n) => [n.lat, n.lng]);
    if (nodes.length === 1) {
      map.setView([latVal, lngVal], 15); // Zoom dekat jika baru 1 titik
    } else {
      map.fitBounds(L.latLngBounds(latlngs), { padding: [60, 60] });
    }
  }

  // Kosongkan input
  nameInput.value = "";
  latInput.value = "";
  lngInput.value = "";

  updateUI();
  showToast(`Titik "${finalName}" berhasil ditambahkan!`, "success");
});

// Listener Enter pada input manual untuk kenyamanan pengguna
["input-name", "input-lat", "input-lng"].forEach(id => {
  document.getElementById(id).addEventListener("keyup", function (e) {
    if (e.key === "Enter") {
      document.getElementById("btn-add-manual").click();
    }
  });
});

// ============================================================
// TOMBOL: SHOW/HIDE DETAILS
// ============================================================
const btnToggleDetails = document.getElementById("btn-toggle-details");
const detailsSection = document.getElementById("details-section");
let showDetails = false;

btnToggleDetails.addEventListener("click", function () {
  showDetails = !showDetails;
  const textEl = btnToggleDetails.querySelector(".details-btn-text");
  if (showDetails) {
    detailsSection.style.display = "flex";
    if (textEl) textEl.textContent = "Sembunyikan Rincian Proses";
  } else {
    detailsSection.style.display = "none";
    if (textEl) textEl.textContent = "Tampilkan Rincian Proses";
  }
});

// ============================================================
// TOMBOL: GENERATE RANDOM POINTS
// ============================================================
document.getElementById("btn-random").addEventListener("click", function () {
  if (isSolved) {
    resetAll();
  }

  // Bersihkan titik yang ada
  clearAll();

  // Batas Lampung (wilayah Bandar Lampung dan sekitarnya)
  const bounds = {
    latMin: -5.48,
    latMax: -5.32,
    lngMin: 105.15,
    lngMax: 105.38,
  };

  const count = Math.floor(Math.random() * 4) + 6; // 6–9 titik acak

  for (let i = 0; i < count; i++) {
    const lat =
      bounds.latMin + Math.random() * (bounds.latMax - bounds.latMin);
    const lng =
      bounds.lngMin + Math.random() * (bounds.lngMax - bounds.lngMin);

    const id = nodes.length;
    const isStart = id === 0;
    const number = id + 1;

    nodes.push({ id, lat, lng });

    const marker = L.marker([lat, lng], {
      icon: createNodeIcon(number, isStart),
    }).addTo(map);

    // Tooltip saat hover (Clean Style)
    marker.bindTooltip(`
      <div style="
        background: #FFFFFF;
        border: 1px solid #E2E8F0;
        border-radius: 8px;
        padding: 8px 12px;
        font-family: Inter, sans-serif;
        box-shadow: 0 4px 12px rgba(15,23,42,0.12);
        min-width: 140px;
      ">
        <div style="font-size:12px; font-weight:700; color:#0F172A; margin-bottom:4px;">
          ${isStart ? '📍 Start Node' : `Titik ${number}`}
        </div>
        <div style="
          font-family: 'JetBrains Mono', monospace;
          font-size: 10px;
          color: #2563EB;
          line-height: 1.8;
          background: #F7F9FC;
          padding: 4px 6px;
          border-radius: 4px;
        ">
          ${lat.toFixed(6)}<br>${lng.toFixed(6)}
        </div>
      </div>
    `, { className: 'tooltip-clean', direction: 'top', offset: [0, isStart ? -42 : -38] });

    marker.bindPopup(nodePopupContent(number, lat, lng, isStart));
    markers.push(marker);
  }

  distMatrix = buildDistanceMatrix(nodes);

  // Fit map ke bounding box titik-titik
  if (nodes.length > 0) {
    const latlngs = nodes.map((n) => [n.lat, n.lng]);
    map.fitBounds(L.latLngBounds(latlngs), { padding: [60, 60] });
  }

  updateUI();
  showToast(`${count} titik acak berhasil dibuat!`, "success");
});

// ============================================================
// RENDER: MST POLYLINES (abu-abu / putus-putus)
// ============================================================
function renderMST(mstEdges) {
  for (const edge of mstEdges) {
    const from = nodes[edge.from];
    const to = nodes[edge.to];

    const poly = L.polyline(
      [
        [from.lat, from.lng],
        [to.lat, to.lng],
      ],
      {
        color: '#94A3B8',       // slate-400
        weight: 2,
        opacity: 0.8,
        dashArray: '7, 5'
      }
    );

    if (showMst) {
      poly.addTo(map);
    }

    poly.bindTooltip(
      `MST: ${edge.from + 1} → ${edge.to + 1}<br>${edge.weight.toFixed(2)} km`,
      { className: "leaflet-tooltip-dark", sticky: true }
    );

    mstPolylines.push(poly);
  }
}

// ============================================================
// RENDER: TSP ROUTE POLYLINE (cobalt / solid / animated)
// ============================================================
function renderTSPRoute(hamCycle) {
  const latlngs = hamCycle.map((idx) => [nodes[idx].lat, nodes[idx].lng]);

  tspPolyline = L.polyline(latlngs, {
    color: '#2563EB',       // cobalt
    weight: 4,
    opacity: 1,
    lineJoin: 'round',
    lineCap: 'round',
    className: 'tsp-route-animated'
  });

  if (showTsp) {
    tspPolyline.addTo(map);
  }

  tspPolyline.bindTooltip("Rute TSP (Hamiltonian Cycle)", {
    className: "leaflet-tooltip-dark",
    sticky: true,
  });

  // Fit map ke rute
  if (showTsp && tspPolyline) {
    map.fitBounds(tspPolyline.getBounds(), { padding: [80, 80] });
  }
}

// ============================================================
// UPDATE: PANEL HASIL (Statistik Rute)
// ============================================================
function updateResultPanel(result) {
  const { tspDistance } = result;
  document.getElementById("res-tsp-dist").textContent = tspDistance.toFixed(2) + " km";
}

// ============================================================
// RENDER: DAFTAR TITIK SECARA DINAMIS
// ============================================================
function renderNodeList() {
  const container = document.getElementById("node-list-container");
  container.innerHTML = "";

  nodes.forEach((node, i) => {
    const isStart = i === 0;
    const item = document.createElement("div");
    item.className = "node-item";
    
    item.addEventListener("click", () => {
      // Pertahankan zoom jika sudah dekat (>= 13), jika tidak zoom ke 15 agar toko/gedung terlihat jelas
      const currentZoom = map.getZoom();
      const targetZoom = currentZoom >= 13 ? currentZoom : 15;
      map.setView([node.lat, node.lng], targetZoom);
      markers[i].openPopup();
    });

    item.innerHTML = `
      <span class="node-dot ${isStart ? 'start' : 'normal'}"></span>
      <span class="node-num">${isStart ? 'S' : i + 1}</span>
      <span style="flex: 1; min-width: 0; display: flex; flex-direction: column;">
        <span class="node-name-text" style="font-size: 11.5px; font-weight: 600; color: var(--color-text-primary); text-overflow: ellipsis; white-space: nowrap; overflow: hidden;">${node.name}</span>
        <span class="node-coords" style="font-size: 9px; color: var(--color-text-secondary);">${node.lat.toFixed(4)}, ${node.lng.toFixed(4)}</span>
      </span>
    `;
    container.appendChild(item);
  });
}

// ============================================================
// UPDATE: PANEL INFO (jumlah titik & hint text)
// ============================================================
function updateUI() {
  const count = nodes.length;
  document.getElementById("node-count").textContent = count;

  const canSolve = count >= 3;
  document.getElementById("btn-solve").disabled = !canSolve;

  if (count === 0) {
    document.getElementById("hint-text").textContent = "Double klik peta untuk menyalin koordinat";
  } else if (count === 1) {
    document.getElementById("hint-text").textContent = "Tambahkan minimal 2 titik lagi";
  } else if (count === 2) {
    document.getElementById("hint-text").textContent = "Tambahkan 1 titik lagi untuk mulai";
  } else {
    if (isSolved) {
      document.getElementById("hint-text").textContent = "Rute berhasil dihitung.";
    } else {
      document.getElementById("hint-text").textContent = `${count} titik siap. Klik tombol Hitung Rute.`;
    }
  }
  
  renderNodeList();
}

// ============================================================
// HELPER: BERSIHKAN RUTE (tanpa hapus markers)
// ============================================================
function clearRoutes() {
  for (const poly of mstPolylines) map.removeLayer(poly);
  mstPolylines = [];

  if (tspPolyline) {
    map.removeLayer(tspPolyline);
    tspPolyline = null;
  }
}

// ============================================================
// HELPER: BERSIHKAN SEMUA (markers + rute)
// ============================================================
function clearAll() {
  clearRoutes();
  for (const m of markers) map.removeLayer(m);
  markers = [];
  nodes = [];
  distMatrix = [];
}

// ============================================================
// HELPER: RESET PENUH
// ============================================================
function resetAll() {
  clearAll();
  isSolved = false;

  document.getElementById("res-tsp-dist").textContent = "—";
  
  document.getElementById("btn-solve").style.display = "flex";
  document.getElementById("btn-solve").disabled = true;
  document.getElementById("btn-reset").style.display = "none";

  // Re-enable toggles default state
  showMst = true;
  showTsp = true;
  toggleMstEl.classList.add("active-mst");
  toggleMstEl.setAttribute("aria-checked", "true");
  toggleTspEl.classList.add("active-route");
  toggleTspEl.setAttribute("aria-checked", "true");

  // Reset details section
  document.getElementById("steps-tbody").innerHTML = "";
  document.getElementById("euler-tour-text").textContent = "—";
  document.getElementById("ham-cycle-text").textContent = "—";
  showDetails = false;
  detailsSection.style.display = "none";
  const textEl = btnToggleDetails.querySelector(".details-btn-text");
  if (textEl) textEl.textContent = "Tampilkan Rincian Proses";

  // Clear manual inputs
  document.getElementById("input-name").value = "";
  document.getElementById("input-lat").value = "";
  document.getElementById("input-lng").value = "";

  // Set view back to Lampung default
  map.setView([-5.3971, 105.2668], 12);

  updateUI();
  showToast("Reset berhasil. Peta sudah bersih.", "info");
}

// ============================================================
// HELPER: TOAST NOTIFIKASI
// ============================================================
function showToast(message, type = "info") {
  const container = document.getElementById("toast-container");
  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;

  const icons = { success: "✓", error: "✗", warning: "⚠", info: "ℹ" };
  toast.innerHTML = `
    <span class="toast-icon">${icons[type] || "ℹ"}</span>
    <span>${message}</span>
  `;

  container.appendChild(toast);

  // Animasi masuk
  requestAnimationFrame(() => toast.classList.add("toast-show"));

  // Hilang otomatis setelah 3.5 detik
  setTimeout(() => {
    toast.classList.remove("toast-show");
    toast.classList.add("toast-hide");
    setTimeout(() => toast.remove(), 400);
  }, 3500);
}

// ============================================================
// SETUP: LAYER TOGGLES (MST & TSP visibility)
// ============================================================
const toggleMstEl = document.getElementById("toggle-mst");
const toggleTspEl = document.getElementById("toggle-tsp");

toggleMstEl.addEventListener("click", () => {
  showMst = !showMst;
  toggleMstEl.classList.toggle("active-mst", showMst);
  toggleMstEl.setAttribute("aria-checked", showMst);
  
  mstPolylines.forEach(poly => {
    if (showMst) {
      poly.addTo(map);
    } else {
      map.removeLayer(poly);
    }
  });
});

toggleTspEl.addEventListener("click", () => {
  showTsp = !showTsp;
  toggleTspEl.classList.toggle("active-route", showTsp);
  toggleTspEl.setAttribute("aria-checked", showTsp);
  
  if (tspPolyline) {
    if (showTsp) {
      tspPolyline.addTo(map);
    } else {
      map.removeLayer(tspPolyline);
    }
  }
});

// ============================================================
// RENDER: TABEL LANGKAH ALGORITMA & DETAIL TUR
// ============================================================
function renderStepsTable(kruskalSteps, eulerTour, hamCycle) {
  const tbody = document.getElementById("steps-tbody");
  tbody.innerHTML = "";

  kruskalSteps.forEach((step, i) => {
    const fromNode = nodes[step.edge.from];
    const toNode = nodes[step.edge.to];
    const tr = document.createElement("tr");
    tr.className = step.accepted ? "step-accepted" : "step-rejected";
    tr.innerHTML = `
      <td>${i + 1}</td>
      <td style="max-width: 115px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${fromNode.name} → ${toNode.name}">
        ${fromNode.name} → ${toNode.name}
      </td>
      <td>${step.edge.weight.toFixed(2)} km</td>
      <td>
        <span class="badge ${step.accepted ? "badge-ok" : "badge-skip"}">
          ${step.accepted ? "✓ Ok" : "✗ Skip"}
        </span>
      </td>
    `;
    tbody.appendChild(tr);
  });

  // Euler tour
  document.getElementById("euler-tour-text").textContent =
    eulerTour.map((idx) => nodes[idx].name).join(" → ");

  // Ham cycle
  document.getElementById("ham-cycle-text").textContent =
    hamCycle.map((idx) => nodes[idx].name).join(" → ");
}

// ============================================================
// INISIALISASI
// ============================================================
updateUI();
