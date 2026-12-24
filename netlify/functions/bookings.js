
exports.handler = async (event) => {
  const headers = {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store'
  };

  const response = (statusCode, data) => ({
    statusCode,
    headers,
    body: JSON.stringify(data)
  });

  if (event.httpMethod !== 'POST') {
    return response(405, {
      ok: false,
      error: 'Method not allowed'
    });
  }

  try {
    const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
    const CHAT_ID = process.env.TELEGRAM_CHAT_ID;

    if (!BOT_TOKEN || !CHAT_ID) {
      console.error('Telegram environment variables missing');
      return response(503, {
        ok: false,
        error: 'Telegram sozlanmagan.'
      });
    }

    const data = JSON.parse(event.body || '{}');

    const property = String(data.property || '').trim();
    const date = String(data.date || '').trim();
    const time = String(data.time || '').trim();
    const phone = String(data.phone || '').trim();
    const price = String(data.price || '-').trim();

    if (!property || !date || !time || !phone) {
      return response(400, {
        ok: false,
        error: 'Barcha maydonlarni to‘ldiring.'
      });
    }

    if (
      property.length > 200 ||
      date.length > 30 ||
      time.length > 30 ||
      phone.length > 50 ||
      price.length > 50
    ) {
      return response(400, {
        ok: false,
        error: 'Ma’lumotlar hajmi juda katta.'
      });
    }

    const message = [
      '🏡 YANGI BRON SO‘ROVI',
      '',
      `🏠 Uy: ${property}`,
      `💵 Narx: ${price}`,
      `📅 Sana: ${date}`,
      `🕒 Vaqt: ${time}`,
      `📞 Telefon: ${phone}`
    ].join('\n');

    const tgResponse = await fetch(
      `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          chat_id: CHAT_ID,
          text: message
        }),
        signal: AbortSignal.timeout(15000)
      }
    );

    const tgResult = await tgResponse.json();

    if (!tgResponse.ok || !tgResult.ok) {
      console.error('Telegram sending failed:', tgResult.description);

      return response(502, {
        ok: false,
        error: 'Telegram xabarni yubormadi.'
      });
    }

    return response(200, { ok: true });

  } catch (error) {
    console.error('Booking function error:', error);

    return response(500, {
      ok: false,
      error: 'Server xatosi.'
    });
  }
};
