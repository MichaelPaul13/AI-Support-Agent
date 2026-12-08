// services/ticketService.js
const https = require('https');
const url = require('url');
require('dotenv').config();

function postWebhook(webhookUrl, payload) {
  return new Promise((resolve, reject) => {
    const u = url.parse(webhookUrl);
    const body = Buffer.from(JSON.stringify(payload));
    const opts = {
      hostname: u.hostname,
      path: u.path,
      port: u.port || 443,
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Content-Length': body.length }
    };
    const req = https.request(opts, res => {
      res.on('data', () => {});
      res.on('end', resolve);
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

async function notifySlack({ tenantKey, message, reply }) {
  const webhook = process.env.SLACK_WEBHOOK_URL;
  if (!webhook || !webhook.trim()) {
    console.warn('SLACK_WEBHOOK_URL is not set; skipping Slack notification');
    return;
  }
  const payload = { text: `*New chat (${tenantKey})*\n*User:* ${message}\n*Bot:* ${reply}` };
  await postWebhook(webhook, payload);
}

module.exports = { notifySlack };
