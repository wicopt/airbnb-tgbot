// domain/allocateCents.js
// Делит целое число центов пропорционально весам (метод наибольших остатков).
// Сумма результата всегда ровно равна totalCents.
function allocateCents(totalCents, weights) {
  const sum = weights.reduce((a, b) => a + b, 0);
  if (!(sum > 0)) throw new Error("Сумма весов должна быть > 0");

  const raw = weights.map(w => (totalCents * w) / sum);
  const result = raw.map(Math.floor);
  let rest = totalCents - result.reduce((a, b) => a + b, 0);

  raw
    .map((v, i) => ({ i, frac: v - Math.floor(v) }))
    .sort((a, b) => b.frac - a.frac)
    .slice(0, rest)
    .forEach(({ i }) => result[i]++);

  return result;
}

module.exports = { allocateCents };