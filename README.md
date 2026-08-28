# hosainy-store-sys — برنامج حسابات المكتبة (نسخة سطح المكتب)

تطبيق Electron + React + Vite لإدارة حسابات مكتبة/متجر محليًا على الجهاز (بدون إنترنت)، بياناته مخزنة في ملف محلي على الكمبيوتر بدل السحابة.

## التشغيل للتطوير

```bash
npm install
npm start        # يفتح تطبيق الـ Electron مباشرة (يحمّل dist/index.html الجاهز)
```

لبناء نسخة جديدة من الواجهة بعد أي تعديل في `src/`:

```bash
npm run build     # vite build -> يحدّث dist/
```

## هيكل المشروع

- `src/App.jsx` — كود الواجهة الرئيسي (React)
- `main.js`, `preload.js`, `storage-handlers.js` — طبقة Electron ومسؤولة عن فتح النافذة والحفظ المحلي للبيانات
- `dist/` — نسخة مبنية جاهزة من الواجهة (تُحمَّل مباشرة عند التشغيل)
- `تشغيل البرنامج.bat` / `تشغيل-mac-linux.sh` — سكربتات تشغيل جاهزة للمستخدم النهائي (تعمل `npm install` ثم `npm start`)
- `products/` — منتجات رقمية مستقلة أخرى (one-time purchase)، مش جزء من برنامج المكتبة ده — راجع [`products/README.md`](./products/README.md)
