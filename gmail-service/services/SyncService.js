// services/SyncService.js
const { fetchPayoutEmails } = require("../gmail/GmailClient");
const { parsePayoutEmail } = require("../parsers/payoutEmailParser");
const { payoutToPayments } = require("./payoutToPayments");
const PaymentService = require("./PaymentService");
const PaymentRepository = require("../repositories/PaymentRepository");
const RoomRepository = require("../repositories/RoomRepository");

class SyncService {
  #running = new Set();

  async sync(groupId) {
    if (this.#running.has(groupId)) return { skipped: true, reason: "already running" };
    this.#running.add(groupId);
    
    try {
      const [lastDate, apartmentMap] = await Promise.all([
        PaymentRepository.getLastPaymentDate(groupId),
        RoomRepository.getListingMap(groupId),
      ]);

      const emails = (await fetchPayoutEmails(groupId, 1000))
        .filter(e => !lastDate || new Date(e.date) > new Date(lastDate));

      const result = { groupId, emails: emails.length, savedCount: 0, savedPayments: [], errors: [] };

      for (const email of emails) {
        try {
          const payout = parsePayoutEmail(email);
          const payments = payoutToPayments(payout, apartmentMap);
          const { saved, errors } = await PaymentService.savePayments(payments, groupId);

          result.savedCount += saved.length;
          result.savedPayments.push(...saved);
          result.errors.push(...errors.map(e => ({ messageId: email.id, ...e })));
        } catch (e) {
          result.errors.push({ messageId: email.id, error: e.message });
        }
      }
      return result;
    } finally {
        
      this.#running.delete(groupId);
    }
  }
}


module.exports = SyncService;