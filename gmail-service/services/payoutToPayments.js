// services/payoutToPayments.js  (чистая функция)
const Payment = require("../domain/Payment");
const { allocateCents } = require("../domain/allocateCents");

const CATEGORY = "Airbnb Payout";

function payoutToPayments(payout, apartmentMap) {
  // 1. Сначала проверяем ВСЕ квартиры. Если хоть одной нет, вся выплата
  //    не сохраняется, иначе доли посчитаются неверно.
  const unknown = payout.bookings
    .map(b => b.apartment)
    .filter(name => !apartmentMap[name]);
  if (unknown.length > 0) {
    throw new Error(`Неизвестные квартиры: ${[...new Set(unknown)].join("; ")}`);
  }

  // 2. Раскладываем сумму по всем бронированиям в центах.
  const cents = allocateCents(
    Math.round(payout.totalUsd * 100),
    payout.bookings.map(b => b.amountThb)
  );

  // 3. Собираем доменные объекты.
  return payout.bookings.map((b, i) =>
    new Payment({
      room_number: apartmentMap[b.apartment],
      amount: cents[i] / 100,
      payment_date: payout.date,
      category: CATEGORY,
    })
  );
}

module.exports = { payoutToPayments };