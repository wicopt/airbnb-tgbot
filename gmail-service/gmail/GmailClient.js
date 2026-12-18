const { google } = require("googleapis");
const { getGoogleAuthClient } = require("../config/gmail-auth");

const PAYOUT_QUERY = 'subject:"We sent a payout of"';

async function fetchPayoutEmails(groupId, limit = 3) {
  const auth = await getGoogleAuthClient(groupId);
  const gmail = google.gmail({ version: "v1", auth });

  const list = await gmail.users.messages.list({
    userId: "me",
    maxResults: limit,
    q: PAYOUT_QUERY,
  });

  const emails = [];
  for (const { id } of list.data.messages ?? []) {
    const { data } = await gmail.users.messages.get({ userId: "me", id, format: "full" });
    const textPart = findTextPlain(data.payload);

    emails.push({
      id,
      date: new Date(Number(data.internalDate)).toISOString().slice(0, 10),
      subject: data.payload.headers?.find(h => h.name === "Subject")?.value ?? "",
      text: textPart?.body?.data
        ? Buffer.from(textPart.body.data, "base64url").toString("utf-8")
        : null,
    });
  }
  return emails;
}

function findTextPlain(payload) {
  if (payload.mimeType === "text/plain") return payload;
  for (const part of payload.parts ?? []) {
    const found = findTextPlain(part);
    if (found) return found;
  }
  return null;
}

module.exports = { fetchPayoutEmails };