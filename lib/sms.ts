/**
 * SMS gateway adapter.
 *
 * با تنظیم متغیرهای SMS_PROVIDER و SMS_API_KEY، کد تأیید واقعاً پیامک می‌شود.
 * بدون تنظیم، حالت دمو فعال است و کد روی همان صفحه نمایش داده می‌شود.
 */
export type SmsResult = { sent: boolean; provider: string; debugCode?: string };

export async function sendOtp(phone: string, code: string): Promise<SmsResult> {
  const provider = (process.env.SMS_PROVIDER || "").trim().toLowerCase();
  const apiKey = (process.env.SMS_API_KEY || "").trim();
  const sender = (process.env.SMS_SENDER || "").trim();
  const text = `کد تأیید کافینو: ${code}\nاین کد را در اختیار دیگران قرار ندهید.`;

  if (!provider || !apiKey) {
    return { sent: false, provider: "demo", debugCode: code };
  }

  try {
    if (provider === "kavenegar") {
      const url = new URL(
        `https://api.kavenegar.com/v1/${apiKey}/sms/send.json`,
      );
      url.searchParams.set("receptor", phone);
      url.searchParams.set("message", text);
      if (sender) url.searchParams.set("sender", sender);
      const res = await fetch(url, { method: "GET", cache: "no-store" });
      return { sent: res.ok, provider };
    }

    if (provider === "mellipayamak") {
      const res = await fetch("https://rest.payamak-panel.com/api/SendSMS/SendSMS", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: process.env.SMS_USERNAME || sender,
          password: apiKey,
          to: phone,
          from: sender,
          text,
        }),
      });
      return { sent: res.ok, provider };
    }

    if (provider === "ghasedak") {
      const res = await fetch("https://api.ghasedak.me/v2/sms/send/simple", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          apikey: apiKey,
        },
        body: new URLSearchParams({ receptor: phone, message: text, linenumber: sender }),
      });
      return { sent: res.ok, provider };
    }

    // generic webhook: POST {to, text}
    const res = await fetch(provider, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({ to: phone, from: sender, text }),
    });
    return { sent: res.ok, provider: "webhook" };
  } catch (err) {
    console.error("SMS send failed", err);
    return { sent: false, provider };
  }
}
