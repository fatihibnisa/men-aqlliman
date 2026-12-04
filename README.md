# 🧠 Men Aqlliman!

Manga uslubidagi onlayn viktorina o'yini. Uning maqsadi: hammadan aqlli ekaningni isbotlash.

## Ishga tushirish
```
npm install
npm start
```
Keyin brauzerda oching: http://localhost:3000

## Rejimlar
- ⚔️ **Duel (1ga1):** xona kodi yoki havola orqali do'st bilan onlayn o'ynash
- 🤖 **Botga qarshi:** Robo-Sensei bilan o'ynash (internetsiz ham ishlaydi)
- 👥 **Guruh jangi:** 2–8 kishi, podium bilan
- 🪜 **Daho zinapoyasi:** 15 ta savol va 3 ta yordam (50:50, auditoriya, vaqtni to'xtatish)
- 📅 **Kunlik savol:** hamma bir xil savolga javob beradi va "faqat X% topdi" statistikasi chiqadi
- 🏆 **Reyting**, unvonlar, nishonlar, kunlik olov 🔥, natija kartasi 📸

## Fayllar
- `public/questions.js`: savollar bazasi. Yangi savol qo'shish uchun shu yerga yozing (birinchi variant har doim to'g'ri javob)
- `public/engine.js`: o'yin xonasi mantiqi (server va bot uchun umumiy)
- `public/app.js`: barcha ekranlar va animatsiyalar
- `public/avatars.js`: chibi personajlar
- `public/backend.js`: Firebase / lokal server bilan ishlash
- `public/firebase-config.js`: Firebase sozlamalari
- `database.rules.json`: Firebase xavfsizlik qoidalari
- `server.js`: lokal server (sinov uchun)
- `data/db.json`: o'yinchilar va statistika (avtomatik yaratiladi)

## Internetga chiqarish (tekin, 24/7)
GitHub Pages + Firebase orqali joylanadi, bosqichma-bosqich yo'riqnoma [INTERNETGA_CHIQARISH.md](INTERNETGA_CHIQARISH.md) da.

## Ishlash rejimlari
O'yin qaysi rejimda ishlashini o'zi aniqlaydi:
- **Firebase:** `public/firebase-config.js` to'ldirilgan bo'lsa. Internetda, hamma joydan o'ynash mumkin.
- **Lokal server:** `npm start` bilan ishga tushirilgan bo'lsa. Faqat shu kompyuterda ishlaydi.
- **Internetsiz:** yuqoridagilarning hech biri bo'lmasa. Bunda faqat bot, zinapoya va profil ishlaydi.
