const cron = require("node-cron");
const SyncService = require("../services/SyncService");

const syncService = new SyncService();

// каждый день в 08:00
cron.schedule("0 8 * * *", async () => {
    console.log("Запуск планового сбора выплат...");
    const groupIds = process.env.GROUP_IDS?.split(",") || [];
    for (const groupId of groupIds) {
        await syncService.sync(groupId);
    }
});

console.log("Scheduler запущен");