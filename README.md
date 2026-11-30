# WIUT Math Prep

WIUT (Westminster International University in Tashkent) matematika kirish imtihoniga tayyorlanish uchun ilova.
Mavzular, qiyinlik va savol turlari WIUT'ning 2024 va 2025-yilgi namunaviy imtihonlari asosida tuzilgan.

## Ishga tushirish

```bash
npm install
npm run dev
```

Keyin brauzerda http://localhost:5173 ni oching.

Production build va uni tekshirish:

```bash
npm run build
npm run preview
```

Natija `dist/` papkasiga tushadi va istalgan statik hostingda (GitHub Pages, Netlify, Vercel) ishlaydi. HTTPS orqali ochilganda ilovani telefonga **o'rnatish** mumkin (PWA). Bir marta ochilgandan keyin internetsiz ham ishlaydi.

## Bo'limlar

| Bo'lim | Nima qiladi |
|---|---|
| **Diagnostika** | 16 mavzu bo'yicha 22 ta savol. Har bir mavzuning boshlang'ich darajasini aniqlaydi |
| **Reja** | Mavzularni ustuvorlik bo'yicha tartiblaydi (imtihondagi og'irlik × o'zlashtirilmagan qism) va imtihon sanasigacha haftalik yo'l xaritasi tuzadi |
| **Mavzular** | Har bir mavzu uchun nazariya, formulalar, namunaviy yechim, ko'p uchraydigan xatolar va imtihon maslahati |
| **Mashq** | Darhol tekshiriladigan savollar, yordam (hint) va o'zbekcha yechimlar. "Aqlli tanlov" va "Xatolar ustida ishlash" rejimlari bor |
| **Sinov imtihoni** | 2025 formati: 90 daqiqa, 10×2 + 15×4 test + 2×6 + 1×8 ochiq savol = 100 ball. Ochiq savollar mezon bo'yicha o'zingiz baholaysiz |
| **Statistika** | Mavzular bo'yicha o'zlashtirish, sinov natijalari dinamikasi, qiyinlik bo'yicha aniqlik, faollik |
| **Qo'llanma** | Imtihon formati, mavzular chastotasi, vaqt strategiyasi, test usullari, formulalar varaqasi, sozlamalar |

## Klaviatura yorliqlari

| Tugma | Amal |
|---|---|
| `A`–`D` yoki `1`–`4` | Javob variantini tanlash |
| `Enter` | Keyingi savol |
| `H` | Yordam (mashqda) |
| `←` `→` | Savollar orasida yurish (sinov imtihonida) |
| `F` | Savolni "keyinroq qaytish" uchun belgilash |

## Unumdorlik

- Sahifalar bo'laklab yuklanadi (code splitting). Birinchi ochilishda faqat bosh sahifa yuklanadi (~64 KB gzip JS), qolganlari brauzer bo'sh turganda oldindan yuklab qo'yiladi.
- KaTeX (formulalar, ~77 KB) faqat formula bor sahifalarda yuklanadi. Chizilgan formulalar keshlanadi.
- Statistika va tavsiyalar har bir o'zgarishda bir marta hisoblanadi. `localStorage`ga yozish kechiktiriladi (debounce).
- Sinov imtihonida har soniyada faqat taymer qayta chiziladi.

## Tuzilishi

- `src/data/topics.ts`: 16 mavzu (nomi, og'irligi)
- `src/data/lessons.ts`: darslar (faqat dars sahifasida yuklanadi)
- `src/data/questions.ts`: savollar bazasi (122 test + 10 ochiq savol). Savollar inglizcha (imtihondagidek), yechimlar o'zbekcha
- `src/lib/analytics.ts`: o'zlashtirish darajasi, ustuvorlik, taxminiy ball
- `src/lib/select.ts`: diagnostika, mashq va sinov imtihoni uchun savol tanlash

Natijalar brauzerning `localStorage` xotirasida saqlanadi. Boshqa qurilmaga o'tkazish uchun Qo'llanma → Sozlamalar bo'limidagi JSON eksport/importdan foydalaning.

### Yangi savol qo'shish

`src/data/questions.ts` ga yangi obyekt qo'shing. Matematik ifodalar `$...$` ichida KaTeX formatida yoziladi. To'g'ri javob doim `answer: 0` (birinchi variant) qilib yozilishi mumkin, chunki variantlar ekranda aralashtirib ko'rsatiladi.
