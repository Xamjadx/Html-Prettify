# Google Blogger + AdSense Setup Guide (HTML Prettify Studio)

## دليل التثبيت على Google Blogger والربط مع Google AdSense مجاناً

### 1. إنشاء المدونة على Blogger
1. افتح [blogger.com](https://www.blogger.com) وسجّل الدخول بنفس حساب Google المرتبط بـ AdSense.
2. أنشئ مدونة جديدة بعنوان مثل `HTML Prettify Studio` واختر عنواناً مجانياً مثل `htmlprettifystudio.blogspot.com`.

### 2. رفع قالب HTML Prettify Studio
1. من القائمة الجانبية في Blogger افتح **Theme (المظهر)**.
2. اضغط السهم بجانب **Customize (تخصيص)** ثم اختر **Edit HTML (تعديل HTML)** (أو **Restore / استعادة**).
3. استبدل المحتوى بالكامل بمحتوى الملف [`html-prettify-studio-theme.xml`](./html-prettify-studio-theme.xml) واضغط **Save (حفظ)**.

### 3. إنشاء الصفحات القانونية المطلوبة لقبول AdSense
من القائمة الجانبية افتح **Pages (الصفحات)** وأنشئ 4 صفحات (في وضع **HTML view** انسخ كل ملف من مجلد `pages/`):
- **About** ← `blogger/pages/about.html`
- **Privacy Policy** ← `blogger/pages/privacy-policy.html`
- **Terms of Service** ← `blogger/pages/terms-of-service.html`
- **Contact** ← `blogger/pages/contact.html`

ثم افتح **Layout (التنسيق)** → **Footer Pages Menu (PageList1)** وتأكد من تفعيل عرض الصفحات الأربع.

### 4. نشر مقالات برمجية أصلية (مهم جداً للقبول في AdSense)
من **Posts (المشاركات)** انشر المقالات الخمسة الجاهزة في مجلد `starter-posts/` (في وضع **HTML view**)، واستمر في نشر مقالات برمجية قصيرة مفيدة أسبوعياً (حول HTML وCSS وJavaScript وPython وSQL) لأن Google AdSense يراجع المدونة كمحتوى تحريري + أداة مفيدة.

### 5. ربط Google AdSense بالطريقة الصحيحة لـ Blogger
- **مهم جداً:** لا تكتب رابط `blogspot.com` يدوياً داخل موقع `adsense.google.com` (هذا سبب ظهور رسالة `URL restricted domain`).
- بدلاً من ذلك، اذهب داخل لوحة تحكم **Blogger** إلى تبويب **Earnings (الأرباح)** واضغط **Connect AdSense (ربط AdSense)** عندما يصبح التبويب مؤهلاً.
- بعد القبول، افتح **Layout (التنسيق)** وأضف أداة **AdSense** داخل المواضع الجاهزة الثلاثة:
  - `Ad Slot - Top Banner`
  - `Ad Slot - Mid Content`
  - `Ad Slot - Bottom Banner`
- **ملاحظة مهمة:** اترك إعدادات `Custom robots.txt` و `Custom ads.txt` في Blogger على الوضع الافتراضي (غير مفعّلة) ما لم يطلب Blogger تفعيلها عند ربط الأرباح.
