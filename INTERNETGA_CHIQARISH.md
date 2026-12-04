# 🌍 "Men Aqlliman!"ni internetga chiqarish (tekin, 24/7)

Natijada o'yin `https://SIZNING-ISMINGIZ.github.io/men-aqlliman/` manzilida ochiladi.
Do'stlaringiz istalgan shahardan kirib, siz bilan onlayn duel o'ynay oladi.

Kerak bo'ladi: Google akkaunt va GitHub akkaunt. Bank kartasi kerak emas.

---

## 1-QADAM: Firebase loyihasini yaratish (~3 daqiqa)

1. **https://console.firebase.google.com** ga Google akkauntingiz bilan kiring.
2. **"Create a project"** (Loyiha yaratish) tugmasini bosing.
   - Nomi: `men-aqlliman`
   - Google Analytics: **o'chirib qo'ying**, u kerak emas
   - **Create project** → **Continue**
3. **Anonim kirishni yoqing:**
   - Chap menyu: **Build → Authentication** → **Get started**
   - **Sign-in method** bo'limidan **Anonymous** ni tanlang → **Enable** → **Save**
4. **Realtime Database yarating:**
   - Chap menyu: **Build → Realtime Database** → **Create Database**
   - Joylashuv: **europe-west1 (Belgium)** (O'zbekistonga eng yaqini)
   - **Start in locked mode** → **Enable**
5. **Xavfsizlik qoidalarini qo'ying:**
   - Realtime Database ichida **Rules** bo'limini oching
   - U yerdagi hamma narsani o'chiring va loyihadagi `database.rules.json` faylining **butun matnini** joylashtiring
   - **Publish** tugmasini bosing
6. **Veb-ilovani ro'yxatdan o'tkazing:**
   - Chap yuqoridagi ⚙️ → **Project settings**
   - Pastda **Your apps** → **`</>`** (Web) belgisi
   - Nomi: `men-aqlliman` → **Register app**
   - Ekranda `const firebaseConfig = { ... }` degan kod chiqadi. **Uni nusxalab, Claude'ga yuboring.**
     Claude uni `public/firebase-config.js` fayliga o'zi qo'yadi.

> ℹ️ Bu kalitlar maxfiy emas, ular har doim saytda ochiq turadi. Xavfsizlikni 5-qadamdagi qoidalar ta'minlaydi.

---

## 2-QADAM: GitHub'ga yuklash (~3 daqiqa)

1. **https://github.com/new** sahifasini oching.
   - Repository name: `men-aqlliman`
   - **Public** ni tanlang (GitHub Pages bepul faqat public uchun)
   - **Create repository**
2. Fayllarni yuklash. Buni Claude o'zi qilib beradi, siz faqat ruxsat berasiz.
   Agar o'zingiz qilmoqchi bo'lsangiz, PowerShell'da shu buyruqlarni yozing:
   ```
   cd "C:\Users\user\Downloads\shaxsiy rasm uzimni rasmlarim\aqlli-mahalla-mvp\men-aqlliman"
   git init
   git add .
   git commit -m "Men Aqlliman! birinchi versiya"
   git branch -M main
   git remote add origin https://github.com/SIZNING-ISMINGIZ/men-aqlliman.git
   git push -u origin main
   ```
3. **GitHub Pages'ni yoqing:**
   - Repo sahifasida **Settings → Pages**
   - **Source** bo'limida: **GitHub Actions** ni tanlang
   - 1–2 daqiqa kuting. **Actions** bo'limida yashil ✅ belgisi chiqqach, sayt tayyor bo'ladi.

---

## 3-QADAM: Firebase'ga saytingiz manzilini qo'shish

1. Firebase → **Authentication → Settings → Authorized domains**
2. **Add domain** → `SIZNING-ISMINGIZ.github.io` → **Add**

---

## ✅ Tayyor!
`https://SIZNING-ISMINGIZ.github.io/men-aqlliman/` manzilini oching, **DUEL** tugmasini bosing va kodni do'stingizga yuboring.

### Bepul tarif chegaralari (Firebase Spark)
- Bir vaqtda **100 tagacha** onlayn o'yinchi
- 1 GB ma'lumot saqlash, oyiga 10 GB yuklab olish
- Bu chegaralardan o'tilsa ham pul yechilmaydi, shunchaki vaqtincha cheklanadi.

### Yangilash
Kodni o'zgartirgandan keyin `git push` qilish kifoya: sayt 1–2 daqiqada o'zi yangilanadi.
