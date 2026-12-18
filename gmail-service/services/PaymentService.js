// services/PaymentService.js
const PaymentRepository = require("../repositories/PaymentRepository");

class PaymentService {
  static async savePayments(payments, groupId) {
    const saved = [];
    let skipped = 0;
    const errors = [];

    for (const payment of payments) {
      try {
        const row = await PaymentRepository.create(payment.toDatabase(groupId));
        row.alreadyExists ? skipped++ : saved.push(row);
      } catch (e) {
        errors.push({ roomNumber: payment.roomNumber, amount: payment.amount, error: e.message });
      }
    }
    return { saved, skipped, errors };
  }
}

module.exports = PaymentService;