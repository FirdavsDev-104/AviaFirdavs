export const DEFAULT_TELEGRAM_CHANNEL_ID = '-1006087482279';
const PLACEHOLDER_TOKENS = new Set(['', 'your_telegram_bot_token_here', 'CHANGE_ME']);

/**
 * Escapes special characters for Telegram HTML parse_mode.
 */
export function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

/**
 * Formats a numeric price cleanly with currency symbol.
 */
export function formatCurrency(amount, currency = 'USD') {
  const num = Number(amount);
  if (!Number.isFinite(num)) return '$0';
  const symbol = currency === 'USD' ? '$' : `${currency} `;
  const formatted = Number.isInteger(num) ? String(num) : num.toFixed(2);
  return `${symbol}${formatted}`;
}

/**
 * Formats an ISO timestamp into a human-readable date & time string with timezone.
 */
export function formatOrderDateTime(isoString) {
  const date = isoString ? new Date(isoString) : new Date();
  if (Number.isNaN(date.getTime())) {
    return new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
  }

  const pad = (n) => String(n).padStart(2, '0');
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  const seconds = pad(date.getSeconds());

  const offsetMinutes = -date.getTimezoneOffset();
  const sign = offsetMinutes >= 0 ? '+' : '-';
  const absOffset = Math.abs(offsetMinutes);
  const offH = pad(Math.floor(absOffset / 60));
  const offM = pad(absOffset % 60);
  const tzLabel = offM === '00' ? `UTC${sign}${Number(offH)}` : `UTC${sign}${offH}:${offM}`;

  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds} (${tzLabel})`;
}

/**
 * Validates and normalizes incoming order notification payload.
 */
export function validateOrderPayload(payload) {
  if (!payload || typeof payload !== 'object') {
    return { valid: false, error: 'Request body must be a JSON object.' };
  }

  const orderId = String(payload.orderId ?? '').trim();
  if (!orderId) {
    return { valid: false, error: 'orderId is required.' };
  }

  const customer = payload.customer;
  if (!customer || typeof customer !== 'object') {
    return { valid: false, error: 'customer object is required.' };
  }

  const fullName = String(customer.fullName ?? '').trim();
  const phone = String(customer.phone ?? '').trim();
  const email = customer.email ? String(customer.email).trim() : '';

  if (!fullName) {
    return { valid: false, error: 'customer.fullName is required.' };
  }
  if (!phone) {
    return { valid: false, error: 'customer.phone is required.' };
  }

  if (!Array.isArray(payload.items) || payload.items.length === 0) {
    return { valid: false, error: 'items must be a non-empty array.' };
  }

  const items = [];
  for (const rawItem of payload.items) {
    if (!rawItem || typeof rawItem !== 'object') {
      return { valid: false, error: 'Each item must be an object.' };
    }
    const name = String(rawItem.name ?? '').trim();
    const quantity = Number(rawItem.quantity);
    const unitPrice = Number(rawItem.unitPrice);

    if (!name) {
      return { valid: false, error: 'Each item must have a name.' };
    }
    if (!Number.isFinite(quantity) || quantity <= 0) {
      return { valid: false, error: `Invalid quantity for item "${name}".` };
    }
    if (!Number.isFinite(unitPrice) || unitPrice < 0) {
      return { valid: false, error: `Invalid unitPrice for item "${name}".` };
    }

    items.push({
      name,
      quantity,
      unitPrice,
      details: rawItem.details ? String(rawItem.details).trim() : '',
    });
  }

  const totalAmount = Number(payload.totalAmount);
  if (!Number.isFinite(totalAmount) || totalAmount < 0) {
    return { valid: false, error: 'totalAmount must be a valid non-negative number.' };
  }

  const paymentMethod = String(payload.paymentMethod ?? '').trim();
  if (!paymentMethod) {
    return { valid: false, error: 'paymentMethod is required.' };
  }

  const currency = payload.currency ? String(payload.currency).trim().toUpperCase() : 'USD';
  const pnr = payload.pnr ? String(payload.pnr).trim() : '';
  const deliveryAddress = payload.deliveryAddress
    ? String(payload.deliveryAddress).trim()
    : '';
  const createdAt = payload.createdAt ? String(payload.createdAt).trim() : new Date().toISOString();

  const subtotal = payload.subtotal !== undefined ? Number(payload.subtotal) : undefined;
  const taxesAndFees =
    payload.taxesAndFees !== undefined ? Number(payload.taxesAndFees) : undefined;
  const discountAmount =
    payload.discountAmount !== undefined ? Number(payload.discountAmount) : 0;
  const promoCode = payload.promoCode ? String(payload.promoCode).trim() : '';
  const flightSummary =
    payload.flightSummary && typeof payload.flightSummary === 'object'
      ? {
          route: String(payload.flightSummary.route ?? '').trim(),
          airline: String(payload.flightSummary.airline ?? '').trim(),
          flightNumber: String(payload.flightSummary.flightNumber ?? '').trim(),
          departureDate: String(payload.flightSummary.departureDate ?? '').trim(),
          returnDate: String(payload.flightSummary.returnDate ?? '').trim(),
          cabinClass: String(payload.flightSummary.cabinClass ?? '').trim(),
          seats: Array.isArray(payload.flightSummary.seats)
            ? payload.flightSummary.seats.map((s) => String(s).trim()).filter(Boolean)
            : [],
        }
      : null;

  return {
    valid: true,
    data: {
      orderId,
      pnr,
      currency,
      customer: { fullName, phone, email },
      items,
      subtotal,
      taxesAndFees,
      discountAmount: Number.isFinite(discountAmount) ? discountAmount : 0,
      promoCode,
      totalAmount,
      paymentMethod,
      deliveryAddress,
      createdAt,
      flightSummary,
    },
  };
}

/**
 * Formats a validated order into an attractive HTML Telegram receipt message.
 */
export function formatOrderReceiptHtml(order) {
  const currency = order.currency || 'USD';
  const lines = [
    '🛒 <b>NEW ORDER</b>',
    '━━━━━━━━━━━━━━━━━━━━',
    `🆔 <b>Order ID:</b> <code>${escapeHtml(order.orderId)}</code>`,
  ];

  if (order.pnr) {
    lines.push(`🎫 <b>Booking PNR:</b> <code>${escapeHtml(order.pnr)}</code>`);
  }

  lines.push(`🕒 <b>Date &amp; Time:</b> ${escapeHtml(formatOrderDateTime(order.createdAt))}`);
  lines.push('');
  lines.push('👤 <b>Customer Details</b>');
  lines.push(`• <b>Full Name:</b> ${escapeHtml(order.customer.fullName)}`);
  lines.push(`• <b>Phone:</b> ${escapeHtml(order.customer.phone)}`);
  if (order.customer.email) {
    lines.push(`• <b>Email:</b> ${escapeHtml(order.customer.email)}`);
  }
  if (order.deliveryAddress) {
    lines.push(`• <b>Delivery Address:</b> ${escapeHtml(order.deliveryAddress)}`);
  }

  if (order.flightSummary?.route) {
    lines.push('');
    lines.push('✈️ <b>Flight Itinerary</b>');
    lines.push(`• <b>Route:</b> ${escapeHtml(order.flightSummary.route)}`);
    if (order.flightSummary.airline || order.flightSummary.flightNumber) {
      const airlineText = [order.flightSummary.airline, order.flightSummary.flightNumber]
        .filter(Boolean)
        .join(' · ');
      lines.push(`• <b>Flight:</b> ${escapeHtml(airlineText)}`);
    }
    if (order.flightSummary.departureDate) {
      const datesText = order.flightSummary.returnDate
        ? `${order.flightSummary.departureDate} → ${order.flightSummary.returnDate}`
        : order.flightSummary.departureDate;
      lines.push(`• <b>Travel Dates:</b> ${escapeHtml(datesText)}`);
    }
    if (order.flightSummary.cabinClass) {
      lines.push(`• <b>Cabin:</b> ${escapeHtml(order.flightSummary.cabinClass)}`);
    }
    if (order.flightSummary.seats?.length) {
      lines.push(`• <b>Seats:</b> ${escapeHtml(order.flightSummary.seats.join(', '))}`);
    }
  }

  lines.push('');
  lines.push('📦 <b>Ordered Products</b>');
  for (const item of order.items) {
    const lineTotal = item.quantity * item.unitPrice;
    const unitStr = formatCurrency(item.unitPrice, currency);
    const totalStr = formatCurrency(lineTotal, currency);
    lines.push(
      `• <b>${escapeHtml(item.name)}</b>\n  Qty: <b>${item.quantity}</b> × ${escapeHtml(unitStr)} = <b>${escapeHtml(totalStr)}</b>`
    );
    if (item.details) {
      lines.push(`  <i>${escapeHtml(item.details)}</i>`);
    }
  }

  lines.push('');
  lines.push('💳 <b>Payment Summary</b>');
  if (Number.isFinite(order.subtotal)) {
    lines.push(`• <b>Base Fare:</b> ${escapeHtml(formatCurrency(order.subtotal, currency))}`);
  }
  if (Number.isFinite(order.taxesAndFees) && order.taxesAndFees > 0) {
    lines.push(`• <b>Taxes &amp; Fees:</b> ${escapeHtml(formatCurrency(order.taxesAndFees, currency))}`);
  }
  if (order.discountAmount > 0) {
    const promoLabel = order.promoCode ? ` (${escapeHtml(order.promoCode)})` : '';
    lines.push(
      `• <b>Discount${promoLabel}:</b> -${escapeHtml(formatCurrency(order.discountAmount, currency))}`
    );
  }
  lines.push(`• <b>Payment Method:</b> ${escapeHtml(order.paymentMethod)}`);
  lines.push(`💰 <b>Total Order Amount:</b> <b>${escapeHtml(formatCurrency(order.totalAmount, currency))}</b>`);
  lines.push('━━━━━━━━━━━━━━━━━━━━');

  return lines.join('\n');
}

/**
 * Sends an order notification message via the official Telegram Bot API.
 */
export async function sendTelegramOrderNotification(order, options = {}) {
  const botToken = String(options.botToken ?? process.env.TELEGRAM_BOT_TOKEN ?? '').trim();
  const channelId = String(
    options.channelId ?? process.env.TELEGRAM_CHANNEL_ID ?? DEFAULT_TELEGRAM_CHANNEL_ID
  ).trim();
  const fetchImpl = options.fetchImpl ?? globalThis.fetch;

  if (PLACEHOLDER_TOKENS.has(botToken)) {
    const err = new Error('TELEGRAM_BOT_TOKEN is not configured on the server.');
    err.statusCode = 503;
    throw err;
  }

  if (!channelId) {
    const err = new Error('TELEGRAM_CHANNEL_ID is not configured on the server.');
    err.statusCode = 500;
    throw err;
  }

  const text = formatOrderReceiptHtml(order);
  const endpoint = `https://api.telegram.org/bot${botToken}/sendMessage`;

  const response = await fetchImpl(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: channelId,
      text,
      parse_mode: 'HTML',
      disable_web_page_preview: true,
    }),
  });

  let data;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok || !data?.ok) {
    const description = data?.description || `Telegram API returned HTTP ${response.status}`;
    const err = new Error(`Telegram Bot API error: ${description}`);
    err.statusCode = 502;
    throw err;
  }

  return {
    ok: true,
    messageId: data.result?.message_id ?? null,
    chatId: channelId,
  };
}
