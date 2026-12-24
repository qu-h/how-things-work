// Dense augmented matrix, partial pivoting. Only small lesson circuits are intended.
export function eliminate(rows: Float64Array[]) {
  const n = rows.length;
  for (let j = 0; j < n; j++) {
    let pivot = j;
    for (let i = j + 1; i < n; i++) {
      if (Math.abs(rows[i]![j]!) > Math.abs(rows[pivot]![j]!)) pivot = i;
    }
    const row = rows[pivot]!;
    rows[pivot] = rows[j]!;
    rows[j] = row;
    if (!row[j]) return null;
    for (let i = j + 1; i < n; i++) {
      const target = rows[i]!;
      const scale = target[j]! / row[j]!;
      for (let k = j + 1; k <= n; k++) target[k] = target[k]! - scale * row[k]!;
    }
  }
  const x = new Float64Array(n);
  for (let i = n - 1; i >= 0; i--) {
    const row = rows[i]!;
    let value = row[n]!;
    for (let k = i + 1; k < n; k++) value -= row[k]! * x[k]!;
    x[i] = value / row[i]!;
  }
  return x.every(Number.isFinite) ? x : null;
}
