import type Database from "better-sqlite3";

/**
 * Seeds the builtin catalog (systems, news, ratebooks, demo account).
 * Runs on every boot but only inserts what is missing (idempotent).
 */
export function seedDatabase(db: Database.Database) {
  const systemsCount = db
    .prepare("SELECT COUNT(*) AS c FROM systems WHERE is_builtin = 1")
    .get() as { c: number };

  if (systemsCount.c === 0) {
    const insert = db.prepare(
      `INSERT INTO systems (user_id, title, url, category, description, tags, is_builtin, sort_order)
       VALUES (NULL, ?, ?, ?, ?, ?, 1, ?)`,
    );
    const rows: [string, string, string, string, string][] = [
      ["سنجش آموزش و پرورش", "https://my.medu.ir", "آموزش و سنجش", "دریافت کارنامه و ثبت‌نام مدارس", "مدارس,کارنامه"],
      ["ثبت‌نام کنکور (سنجش)", "https://register6.sanjesh.org", "ثبت‌نام‌ها", "ثبت‌نام آزمون‌های سراسری", "کنکور,آزمون"],
      ["سامانه جامع دانشگاه‌ها (سجاد)", "https://sajad.up.ir", "آموزش و سنجش", "خدمات دانشجویی و تأییدیه مدرک", "دانشگاه,مدرک"],
      ["تأمین اجتماعی — خدمات غیرحضوری", "https://eservices.tamin.ir", "بیمه", "سابقه بیمه، دفترچه و احکام", "بیمه,سابقه"],
      ["بیمه سلامت (سپاس)", "https://eservices.ihio.gov.ir", "بیمه", "دفترچه و استعلام بیمه سلامت", "سلامت,دفترچه"],
      ["سازمان امور مالیاتی — My Tax", "https://mytax.tax.gov.ir", "مالیات", "اظهارنامه، مالیات مودیان و کارپوشه", "مالیات,اظهارنامه"],
      ["ثنا — سامانه ثنا قوه قضائیه", "https://sana.adliran.ir", "قضایی و حقوقی", "احراز هویت و خدمات قضایی", "قضایی,احراز"],
      ["ثبت اسناد و املاک", "https://ssaa.ir", "قضایی و حقوقی", "استعلام سند و ثبت رسمی", "سند,املاک"],
      ["بانک ملی ایران — بانکداری اینترنتی", "https://bmi.ir", "بانکی و مالی", "خدمات حساب و پرداخت", "بانک,ملی"],
      ["بانک ملت — همراه بانک", "https://bankmellat.ir", "بانکی و مالی", "خدمات حساب و کارت", "بانک,ملت"],
      ["سامانه صیاد (چک)", "https://sayad.ir", "بانکی و مالی", "ثبت و استعلام چک صیادی", "چک,صیاد"],
      ["همراه اول — خدمات مشترکین", "https://mci.ir", "اپراتورها", "شارژ، بسته اینترنت و قبض", "همراه اول,شارژ"],
      ["ایرانسل — ایرانسل من", "https://irancell.ir", "اپراتورها", "شارژ، بسته و خدمات سیم‌کارت", "ایرانسل,بسته"],
      ["رایتل", "https://rightel.ir", "اپراتورها", "خدمات مشترکین رایتل", "رایتل"],
      ["پست ایران — رهگیری مرسوله", "https://tracking.post.ir", "خدمات عمومی", "رهگیری مرسولات پستی", "پست,رهگیری"],
      ["پلیس +۱۰", "https://epolice.ir", "خدمات عمومی", "خدمات انتظامی و گذرنامه", "پلیس,گذرنامه"],
      ["ثبت احوال — خدمات هویتی", "https://sabteahval.ir", "خدمات عمومی", "کارت ملی، شناسنامه و ثبت وقایع", "ثبت احوال,کارت ملی"],
      ["پیشخوان مجوزهای کشور", "https://iran.gov.ir", "خدمات عمومی", "درگاه ملی مجوزها", "مجوز,کسب و کار"],
      ["ملی پیام (پیامک انبوه)", "https://mellipayamak.com", "ابزارهای آنلاین", "ارسال پیامک و کد تأیید", "پیامک,SMS"],
      ["کاوه‌نگار (فاکتور و حسابداری)", "https://kavenegar.com", "ابزارهای آنلاین", "سامانه پیامکی و حسابداری", "حسابداری,پیامک"],
      ["دیجی‌کالا — فروشگاه", "https://digikala.com", "سایر خدمات", "خرید کالا و لوازم کافی‌نت", "خرید,کالا"],
      ["دیوار — آگهی", "https://divar.ir", "سایر خدمات", "آگهی خرید و فروش", "آگهی"],
      ["سازمان تأمین اجتماعی — لیست بیمه", "https://sama.tamin.ir", "بیمه", "ارسال لیست بیمه کارگاه", "لیست,بیمه"],
      ["سامانه مودیان — کارپوشه", "https://my.tax.gov.ir", "مالیات", "صورتحساب الکترونیکی", "مودیان,صورتحساب"],
      ["دانشگاه آزاد — سامانه سجاد", "https://iausadjad.ac.ir", "آموزش و سنجش", "خدمات دانشجویان دانشگاه آزاد", "آزاد,دانشگاه"],
      ["سامانه استعلام گواهی عدم سوءپیشینه", "https://epolice.ir", "خدمات عمومی", "درخواست گواهی عدم سوءپیشینه", "گواهی,سوءپیشینه"],
    ];
    const txn = db.transaction(() => {
      rows.forEach((r, i) => insert.run(...r, i));
    });
    txn();
  }

  const newsCount = db.prepare("SELECT COUNT(*) AS c FROM news").get() as { c: number };
  if (newsCount.c === 0) {
    const insert = db.prepare("INSERT INTO news (title, body, tag) VALUES (?, ?, ?)");
    insert.run(
      "نسخهٔ ۱.۰ کافینو منتشر شد",
      "میزکار کافینو با بخش‌های سامانه‌ها، چک‌لیست، فاکتور A5، فایل‌رسان، لینک‌دونی، نرخ‌نامه، خدمات بانکی و جعبه‌ابزار حرفه‌ای در دسترس است. ثبت‌نام رایگان است و ۷ روز اول همهٔ امکانات باز است.",
      "اطلاعیه",
    );
    insert.run(
      "آموزش: صدور فاکتور A5 در سه قدم",
      "۱) از منوی «فاکتور A5» فاکتور جدید بسازید. ۲) خدمات و مبلغ را وارد کنید. ۳) با دکمهٔ چاپ، نسخهٔ A5 را برای مشتری چاپ کنید. همهٔ فاکتورها در آرشیو می‌مانند و قابل بک‌آپ هستند.",
      "آموزش",
    );
    insert.run(
      "بک‌آپ اطلاعات را فراموش نکنید",
      "از بخش «بک‌آپ» می‌توانید خروجی کامل داده‌های خودتان را به‌صورت یک فایل JSON بگیرید و در کامپیوتر خودتان نگه دارید.",
      "آموزش",
    );
  }

  const rateCount = db.prepare("SELECT COUNT(*) AS c FROM ratebooks").get() as { c: number };
  if (rateCount.c === 0) {
    const insert = db.prepare(
      "INSERT INTO ratebooks (province, city, title, category, body) VALUES (?, ?, ?, ?, ?)",
    );
    insert.run("تهران", "تهران", "نرخ‌نامهٔ خدمات کافی‌نت — تهران", "چاپ و تایپ", "تایپ A4 ساده: ۱۵٬۰۰۰ تومان\nتایپ A4 با تنظیمات: ۲۵٬۰۰۰ تومان\nپرینت سیاه‌وسفید A4: ۳٬۰۰۰ تومان\nپرینت رنگی A4: ۱۰٬۰۰۰ تومان\nاسکن A4: ۵٬۰۰۰ تومان\nلمینت A4: ۲۰٬۰۰۰ تومان\nصحافی فنر: ۳۵٬۰۰۰ تومان\nکپی کارت ملی: ۳٬۰۰۰ تومان");
    insert.run("تهران", "تهران", "نرخ‌نامهٔ خدمات اینترنتی — تهران", "اینترنت و بازی", "هر ساعت استفاده از سیستم: ۴۰٬۰۰۰ تومان\nشارژ حساب ۱۰ ساعته: ۳۵۰٬۰۰۰ تومان\nچاپ عکس ۳×۴: ۱۵٬۰۰۰ تومان\nدانلود فایل تا ۵۰۰ مگابایت: ۲۰٬۰۰۰ تومان");
    insert.run("اصفهان", "اصفهان", "نرخ‌نامهٔ خدمات کافی‌نت — اصفهان", "چاپ و تایپ", "تایپ A4: ۱۸٬۰۰۰ تومان\nپرینت سیاه‌وسفید A4: ۳٬۵۰۰ تومان\nپرینت رنگی A4: ۱۲٬۰۰۰ تومان\nاسکن: ۶٬۰۰۰ تومان\nلمینت: ۲۵٬۰۰۰ تومان");
    insert.run("مشهد", "مشهد", "نرخ‌نامهٔ خدمات کافی‌نت — خراسان رضوی", "چاپ و تایپ", "تایپ A4: ۱۵٬۰۰۰ تومان\nپرینت سیاه‌وسفید: ۳٬۰۰۰ تومان\nپرینت رنگی: ۱۰٬۰۰۰ تومان\nکپی: ۲٬۰۰۰ تومان");
    insert.run("شیراز", "شیراز", "نرخ‌نامهٔ خدمات کافی‌نت — فارس", "چاپ و تایپ", "تایپ A4: ۱۶٬۰۰۰ تومان\nپرینت سیاه‌وسفید: ۳٬۰۰۰ تومان\nپرینت رنگی: ۱۱٬۰۰۰ تومان\nصحافی: ۳۰٬۰۰۰ تومان");
    insert.run("تبریز", "تبریز", "نرخ‌نامهٔ خدمات کافی‌نت — آذربایجان شرقی", "چاپ و تایپ", "تایپ A4: ۱۵٬۰۰۰ تومان\nپرینت سیاه‌وسفید: ۲٬۵۰۰ تومان\nپرینت رنگی: ۹٬۰۰۰ تومان\nاسکن: ۵٬۰۰۰ تومان");
  }

  // demo account: 09120000000 / demo1234
  const demo = db.prepare("SELECT id FROM users WHERE phone = ?").get("09120000000") as
    | { id: number }
    | undefined;
  if (!demo) {
    const bcrypt = require("bcryptjs") as typeof import("bcryptjs");
    const info = db
      .prepare(
        `INSERT INTO users (phone, full_name, cafe_name, province, city, contact_phone, password_hash, plan, trial_ends_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'trial', datetime('now', '+7 days'))`,
      )
      .run(
        "09120000000",
        "کاربر نمونه",
        "کافی‌نت نمونه",
        "تهران",
        "تهران",
        "09120000000",
        bcrypt.hashSync("demo1234", 10),
      );
    const uid = Number(info.lastInsertRowid);
    const company = db
      .prepare("INSERT INTO companies (user_id, name) VALUES (?, ?)")
      .run(uid, "کافی‌نت نمونه");
    db.prepare(
      "INSERT INTO company_members (company_id, user_id, role) VALUES (?, ?, 'owner')",
    ).run(Number(company.lastInsertRowid), uid);

    const cl = db
      .prepare("INSERT INTO checklists (user_id, title, icon) VALUES (?, ?, ?)")
      .run(uid, "کارهای روزانهٔ کافی‌نت", "clipboard");
    const clId = Number(cl.lastInsertRowid);
    const item = db.prepare(
      "INSERT INTO checklist_items (checklist_id, title, done, sort_order) VALUES (?, ?, ?, ?)",
    );
    [
      ["بررسی شارژ و موجودی دستگاه‌ها", 1],
      ["پاک‌سازی فایل‌های موقت پرینت", 0],
      ["چک کردن قبض برق و اینترنت", 0],
      ["به‌روزرسانی نرخ‌نامه روی دیوار", 0],
    ].forEach(([t, d], i) => item.run(clId, t as string, d as number, i));

    db.prepare(
      "INSERT INTO my_links (user_id, title, url, category, note) VALUES (?, ?, ?, ?, ?)",
    ).run(uid, "پنل پیامک کاوه‌نگار", "https://kavenegar.com", "کاری", "کد تأیید مشتری");

    db.prepare(
      "INSERT INTO my_links (user_id, title, url, category, note) VALUES (?, ?, ?, ?, ?)",
    ).run(uid, "دفترچهٔ نرخ‌نامهٔ من", "https://example.com/rates", "شخصی", null);

    db.prepare(
      "INSERT INTO invoices (user_id, number, customer, customer_phone, items_json, total, discount, payable) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    ).run(
      uid,
      "A5-1001",
      "مشتری نمونه",
      "09121111111",
      JSON.stringify([
        { title: "تایپ نامه", qty: 2, price: 15000 },
        { title: "پرینت رنگی A4", qty: 3, price: 10000 },
      ]),
      60000,
      0,
      60000,
    );
  }
}
