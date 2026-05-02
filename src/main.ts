// ══════════════════════════════════════
// TIPOS
// ══════════════════════════════════════

interface ReservationResult {
  readonly success: boolean;
  readonly message: string;
}

interface SeatCount {
  readonly occupied: number;
  readonly available: number;
}

interface ContiguousResult {
  readonly found: boolean;
  readonly row?: number;
  readonly col?: number;
}

// ══════════════════════════════════════
// CONSTANTES
// ══════════════════════════════════════

const SEAT_FREE = 0 as const;
const SEAT_OCCUPIED = 1 as const;
const ROWS = 8;
const COLS = 10;

// ══════════════════════════════════════
// FUNCIONES LÓGICAS
// ══════════════════════════════════════

function initializeSeatMap(rows: number, cols: number): number[][] {
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => SEAT_FREE)
  );
}

function reserveSeat(seatMap: number[][], row: number, col: number): ReservationResult {
  const totalRows = seatMap.length;
  const totalCols = seatMap[0]?.length ?? 0;
  if (row < 1 || row > totalRows || col < 1 || col > totalCols) {
    return { success: false, message: `Asiento (F${row}, C${col}) fuera de rango.` };
  }
  const r = row - 1;
  const c = col - 1;
  if (seatMap[r][c] === SEAT_OCCUPIED) {
    return { success: false, message: `Asiento (F${row}, C${col}) ya está ocupado.` };
  }
  seatMap[r][c] = SEAT_OCCUPIED;
  return { success: true, message: `Asiento (F${row}, C${col}) reservado.` };
}

function countSeats(seatMap: readonly number[][]): SeatCount {
  const allSeats = seatMap.flat();
  const occupied = allSeats.filter(s => s === SEAT_OCCUPIED).length;
  return { occupied, available: allSeats.length - occupied };
}

function findContiguousSeats(seatMap: readonly number[][]): ContiguousResult {
  for (let r = 0; r < seatMap.length; r++) {
    const row = seatMap[r];
    for (let c = 0; c < row.length - 1; c++) {
      if (row[c] === SEAT_FREE && row[c + 1] === SEAT_FREE) {
        return { found: true, row: r + 1, col: c + 1 };
      }
    }
  }
  return { found: false };
}

// ══════════════════════════════════════
// FUNCIONES VISUALES (DOM)
// ══════════════════════════════════════

function renderSeatMap(seatMap: readonly number[][], containerId: string): void {
  const container = document.getElementById(containerId);
  if (!container) return;

  let html = '<table class="seat-map">';
  // Cabecera de columnas
  html += '<tr><th></th>';
  for (let c = 1; c <= COLS; c++) {
    html += `<th>${String(c).padStart(2, '0')}</th>`;
  }
  html += '</tr>';

  // Filas de asientos
  seatMap.forEach((row, rowIndex) => {
    html += `<tr><td class="row-label">F${rowIndex + 1}</td>`;
    row.forEach(seat => {
      const cls = seat === SEAT_OCCUPIED ? 'occupied' : 'free';
      const symbol = seat === SEAT_OCCUPIED ? 'X' : 'L';
      html += `<td class="seat ${cls}">${symbol}</td>`;
    });
    html += '</tr>';
  });

  html += '</table>';
  container.innerHTML = html;
}

function log(containerId: string, message: string, type: 'success' | 'error' | 'info' = 'info'): void {
  const container = document.getElementById(containerId);
  if (!container) return;
  const div = document.createElement('div');
  div.className = `log-entry ${type}`;
  div.textContent = message;
  container.appendChild(div);
}

function renderCount(containerId: string, count: SeatCount): void {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = `
    <span class="badge occupied-badge">🔴 Ocupados: ${count.occupied}</span>
    <span class="badge free-badge">🟢 Disponibles: ${count.available}</span>
  `;
}

// ══════════════════════════════════════
// EJECUCIÓN DE PRUEBAS
// ══════════════════════════════════════

const seatMap = initializeSeatMap(ROWS, COLS);

// PRUEBA 1 — Sala vacía
renderSeatMap(seatMap, 'map-1');
renderCount('count-1', countSeats(seatMap));

// PRUEBA 2 — Reservas válidas
const p2results = [
  reserveSeat(seatMap, 2, 3),
  reserveSeat(seatMap, 2, 4),
  reserveSeat(seatMap, 5, 7),
];
p2results.forEach(r => log('log-2', (r.success ? '✅ ' : '❌ ') + r.message, r.success ? 'success' : 'error'));

// PRUEBA 3 — Asiento ya ocupado
const p3 = reserveSeat(seatMap, 2, 3);
log('log-3', (p3.success ? '✅ ' : '❌ ') + p3.message, p3.success ? 'success' : 'error');

// PRUEBA 4 — Fuera de rango
[reserveSeat(seatMap, 0, 5), reserveSeat(seatMap, 9, 5), reserveSeat(seatMap, 3, 11)]
  .forEach(r => log('log-4', (r.success ? '✅ ' : '❌ ') + r.message, r.success ? 'success' : 'error'));

// PRUEBA 5 — Mapa actualizado
renderSeatMap(seatMap, 'map-5');
renderCount('count-5', countSeats(seatMap));

// PRUEBA 6 — Sala casi llena
let reserved = 0;
for (let r = 1; r <= ROWS && reserved < 78; r++) {
  for (let c = 1; c <= COLS && reserved < 78; c++) {
    const already = (r === 2 && c === 3) || (r === 2 && c === 4) || (r === 5 && c === 7);
    if (!already && reserveSeat(seatMap, r, c).success) reserved++;
  }
}
renderSeatMap(seatMap, 'map-6');
renderCount('count-6', countSeats(seatMap));
const c6 = findContiguousSeats(seatMap);
log('log-6', c6.found ? `🎯 Par encontrado — Fila ${c6.row}, columnas ${c6.col} y ${(c6.col ?? 0) + 1}` : '⚠️ No hay pares contiguos disponibles.', c6.found ? 'success' : 'error');

// PRUEBA 7 — Sala llena
for (let r = 1; r <= ROWS; r++) {
  for (let c = 1; c <= COLS; c++) reserveSeat(seatMap, r, c);
}
renderSeatMap(seatMap, 'map-7');
renderCount('count-7', countSeats(seatMap));
const c7 = findContiguousSeats(seatMap);
log('log-7', c7.found ? `🎯 Par encontrado — Fila ${c7.row}, columnas ${c7.col} y ${(c7.col ?? 0) + 1}` : '⚠️ No hay pares contiguos disponibles.', c7.found ? 'success' : 'error');