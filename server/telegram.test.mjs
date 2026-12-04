import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_TELEGRAM_CHANNEL_ID,
  escapeHtml,
  formatOrderReceiptHtml,
  sendTelegramOrderNotification,
  validateOrderPayload,
} from './telegram.mjs';
import { createApiServer } from './index.mjs';

const SAMPLE_ORDER = {
  orderId: 'bk-1733245600000',
  pnr: 'AW9X4K2',
  currency: 'USD',
  customer: {
    fullName: 'Azizbek <Karimov> & Co',
    phone: '+998 90 123 45 67',
    email: 'azizbek@example.com',
  },
  items: [
    {
      name: 'Adult Flight Ticket (TAS → IST)',
      quantity: 2,
      unitPrice: 240,
      details: 'Uzbekistan Airways · HY 214 · Economy · Seats: 4A, 4B',
    },
    {
      name: 'Child Flight Ticket (TAS → IST)',
      quantity: 1,
      unitPrice: 180,
      details: 'Uzbekistan Airways · HY 214 · Economy',
    },
  ],
  subtotal: 568,
  taxesAndFees: 92,
  discountAmount: 60,
  promoCode: 'AIRWAY25',
  totalAmount: 600,
  paymentMethod: 'Bank Card (•••• 8910)',
  deliveryAddress: 'Tashkent, Amir Temur 107B',
  createdAt: '2026-12-03T14:05:00.000Z',
  flightSummary: {
    route: 'Tashkent (TAS) → Istanbul (IST)',
    airline: 'Uzbekistan Airways',
    flightNumber: 'HY 214',
    departureDate: '2026-12-13',
    returnDate: '2026-12-20',
    cabinClass: 'Economy',
    seats: ['4A', '4B'],
  },
};

test('escapeHtml escapes HTML control characters safely', () => {
  assert.equal(escapeHtml('A & B <script>'), 'A &amp; B &lt;script&gt;');
});

test('validateOrderPayload accepts valid order and optional fields', () => {
  const valid = validateOrderPayload(SAMPLE_ORDER);
  assert.equal(valid.valid, true);
  assert.equal(valid.data.orderId, SAMPLE_ORDER.orderId);
  assert.equal(valid.data.items.length, 2);

  const withoutEmailOrAddress = validateOrderPayload({
    ...SAMPLE_ORDER,
    customer: { fullName: 'Dilnoza Alimova', phone: '+998901112233' },
    deliveryAddress: undefined,
  });
  assert.equal(withoutEmailOrAddress.valid, true);
  assert.equal(withoutEmailOrAddress.data.customer.email, '');
  assert.equal(withoutEmailOrAddress.data.deliveryAddress, '');
});

test('validateOrderPayload rejects missing required fields', () => {
  const missingPhone = validateOrderPayload({
    ...SAMPLE_ORDER,
    customer: { fullName: 'Test User', phone: '' },
  });
  assert.equal(missingPhone.valid, false);

  const emptyItems = validateOrderPayload({
    ...SAMPLE_ORDER,
    items: [],
  });
  assert.equal(emptyItems.valid, false);
});

test('formatOrderReceiptHtml includes all required receipt fields and escapes HTML', () => {
  const { data } = validateOrderPayload(SAMPLE_ORDER);
  const html = formatOrderReceiptHtml(data);

  assert.match(html, /🛒 <b>NEW ORDER<\/b>/);
  assert.match(html, /bk-1733245600000/);
  assert.match(html, /AW9X4K2/);
  assert.match(html, /Azizbek &lt;Karimov&gt; &amp; Co/);
  assert.match(html, /\+998 90 123 45 67/);
  assert.match(html, /azizbek@example\.com/);
  assert.match(html, /Tashkent, Amir Temur 107B/);
  assert.match(html, /Adult Flight Ticket \(TAS → IST\)/);
  assert.match(html, /Qty: <b>2<\/b> × \$240 = <b>\$480<\/b>/);
  assert.match(html, /Child Flight Ticket \(TAS → IST\)/);
  assert.match(html, /Qty: <b>1<\/b> × \$180 = <b>\$180<\/b>/);
  assert.match(html, /Bank Card \(•••• 8910\)/);
  assert.match(html, /\$600/);
  assert.match(html, /Date &amp; Time:/);
});

test('sendTelegramOrderNotification posts to official Telegram Bot API with target channel ID', async () => {
  const { data } = validateOrderPayload(SAMPLE_ORDER);
  let capturedUrl = '';
  let capturedBody = null;

  const mockFetch = async (url, init) => {
    capturedUrl = url;
    capturedBody = JSON.parse(init.body);
    return {
      ok: true,
      status: 200,
      json: async () => ({ ok: true, result: { message_id: 777 } }),
    };
  };

  const result = await sendTelegramOrderNotification(data, {
    botToken: '123456:TEST_TOKEN',
    channelId: DEFAULT_TELEGRAM_CHANNEL_ID,
    fetchImpl: mockFetch,
  });

  assert.equal(result.ok, true);
  assert.equal(result.messageId, 777);
  assert.equal(
    capturedUrl,
    'https://api.telegram.org/bot123456:TEST_TOKEN/sendMessage'
  );
  assert.equal(capturedBody.chat_id, '-1006087482279');
  assert.equal(capturedBody.parse_mode, 'HTML');
  assert.match(capturedBody.text, /🛒 <b>NEW ORDER<\/b>/);
});

test('sendTelegramOrderNotification rejects placeholder bot token', async () => {
  const { data } = validateOrderPayload(SAMPLE_ORDER);
  await assert.rejects(
    () =>
      sendTelegramOrderNotification(data, {
        botToken: 'your_telegram_bot_token_here',
      }),
    (err) => err.statusCode === 503
  );
});

test('HTTP server /api/orders/notify validates input and relays valid orders', async () => {
  let receivedOrder = null;
  const server = createApiServer({
    notifyFn: async (order) => {
      receivedOrder = order;
      return { ok: true, messageId: 901, chatId: DEFAULT_TELEGRAM_CHANNEL_ID };
    },
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();

  try {
    const healthRes = await fetch(`http://127.0.0.1:${port}/api/health`);
    assert.equal(healthRes.status, 200);
    const healthJson = await healthRes.json();
    assert.equal(healthJson.ok, true);
    assert.equal(healthJson.channelId, '-1006087482279');

    const badRes = await fetch(`http://127.0.0.1:${port}/api/orders/notify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId: '' }),
    });
    assert.equal(badRes.status, 400);

    const okRes = await fetch(`http://127.0.0.1:${port}/api/orders/notify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(SAMPLE_ORDER),
    });
    assert.equal(okRes.status, 200);
    const okJson = await okRes.json();
    assert.equal(okJson.ok, true);
    assert.equal(okJson.messageId, 901);
    assert.equal(receivedOrder.orderId, SAMPLE_ORDER.orderId);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
