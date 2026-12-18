class PayoutParseError extends Error {}

const STANDARD_RE =
  /([^\n]+?)\s+฿([\d,.]+)\sTHB\s*\nHome\s•\s([^\n]+)\s*\n([^\n]+)\s*\(\d+\)\s*\n([A-Z0-9]{8,})/g;

const RESOLUTION_RE =
  /([^\n]+?)\s+฿([\d,.]+)\sTHB[\s\S]*?Resolution Payout[\s\S]*?([^\n]+?)\s*\(\d+\)/g;

function parsePayoutEmail({ id, date, subject, text }) {
  if (!text) throw new PayoutParseError("В письме нет text/plain части");

  const totalUsd = parseTotalUsd(subject);
  const type = detectType(text);

  const bookings =
    type === "STANDARD" ? parseStandard(text) : parseResolution(text);

  if (bookings.length === 0) {
    throw new PayoutParseError(`Формат ${type}: бронирования не найдены`);
  }

  return { messageId: id, date, totalUsd, type, bookings };
}

function parseTotalUsd(subject) {
  const m = subject.match(/\$([\d,]+(?:\.\d+)?)\s*USD/);
  if (!m) throw new PayoutParseError(`Не найдена сумма USD в теме: "${subject}"`);
  return Number(m[1].replace(/,/g, ""));
}

function detectType(text) {
  if (text.includes("Resolution Payout")) return "RESOLUTION";
  if (text.includes("Home •")) return "STANDARD";
  throw new PayoutParseError("Неизвестный формат письма");
}

function parseStandard(text) {
  return [...text.matchAll(STANDARD_RE)].map(m => ({
    guest: m[1].trim(),
    amountThb: toNumber(m[2]),
    apartment: m[4].trim(),
    reservationCode: m[5],
  }));
}

function parseResolution(text) {
  return [...text.matchAll(RESOLUTION_RE)].map(m => {
    // В старом regex хвостовая группа с кодом всегда матчилась пустой.
    // Код ищем отдельно, сразу после совпадения.
    const rest = text.slice(m.index + m[0].length);
    const code = rest.match(/^\s*([A-Z0-9]{8,})/)?.[1] ?? null;
    return {
      guest: m[1].trim(),
      amountThb: toNumber(m[2]),
      apartment: m[3].trim(),
      reservationCode: code,
    };
  });
}

const toNumber = s => Number(s.replace(/,/g, ""));

module.exports = { parsePayoutEmail, PayoutParseError };