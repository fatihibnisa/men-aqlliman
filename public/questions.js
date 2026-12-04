// "Men Aqlliman!" — savollar bazasi
// q: savol, a: variantlar (birinchisi har doim TO'G'RI javob — o'yin ularni aralashtiradi)
// f: qiziq fakt, cat: mavzu, d: qiyinlik (1 oson, 2 o'rta, 3 qiyin)
const QUESTIONS = [
  // ===== 🌍 DUNYO VA GEOGRAFIYA =====
  { cat: "🌍 Dunyo", d: 1, q: "Dunyodagi eng katta okean qaysi?", a: ["Tinch okeani", "Atlantika okeani", "Hind okeani", "Shimoliy Muz okeani"], f: "Tinch okeani shunchalik kattaki, unga dunyodagi barcha qit'alar sig'ib ketadi!" },
  { cat: "🌍 Dunyo", d: 1, q: "Yaponiyaning poytaxti qaysi shahar?", a: ["Tokio", "Kioto", "Osaka", "Seul"], f: "Tokio atrofida 37 milliondan ortiq odam yashaydi — bu dunyodagi eng katta shahar hududi." },
  { cat: "🌍 Dunyo", d: 1, q: "Dunyodagi eng baland tog' cho'qqisi qaysi?", a: ["Everest", "K2", "Elbrus", "Kilimanjaro"], f: "Everest har yili taxminan 4 mm ga o'sib bormoqda!" },
  { cat: "🌍 Dunyo", d: 1, q: "Eng katta cho'l qaysi (Antarktidadan tashqari)?", a: ["Sahroi Kabir", "Gobi", "Qizilqum", "Kalaxari"], f: "Sahroi Kabirda ham qor yog'gan holatlar qayd etilgan!" },
  { cat: "🌍 Dunyo", d: 2, q: "Qaysi davlat hududi bo'yicha dunyoda eng katta?", a: ["Rossiya", "Kanada", "Xitoy", "AQSh"], f: "Rossiyada 11 ta vaqt mintaqasi bor!" },
  { cat: "🌍 Dunyo", d: 2, q: "Avstraliyaning poytaxti qaysi shahar?", a: ["Kanberra", "Sidney", "Melburn", "Pert"], f: "Sidney va Melburn poytaxt bo'lish uchun bahslashgani uchun, ular o'rtasida yangi shahar — Kanberra qurilgan." },
  { cat: "🌍 Dunyo", d: 2, q: "Dunyodagi eng uzun daryo qaysi deb hisoblanadi?", a: ["Nil", "Volga", "Missisipi", "Amudaryo"], f: "Nil 11 ta davlat hududidan oqib o'tadi." },
  { cat: "🌍 Dunyo", d: 3, q: "Kanadaning poytaxti qaysi shahar?", a: ["Ottava", "Toronto", "Monreal", "Vankuver"], f: "Kanadada dunyodagi barcha ko'llarning yarmidan ko'pi joylashgan!" },
  { cat: "🌍 Dunyo", d: 3, q: "Qaysi davlat ikki qit'ada — Yevropa va Osiyoda joylashgan?", a: ["Turkiya", "Misr", "Eron", "Gretsiya"], f: "Istanbul — ikki qit'ada joylashgan dunyodagi eng mashhur shahar." },
  { cat: "🌍 Dunyo", d: 3, q: "Dunyodagi eng chuqur ko'l qaysi?", a: ["Baykal", "Kaspiy", "Viktoriya", "Issiqko'l"], f: "Baykalda dunyodagi muzlamagan chuchuk suvning taxminan 20 foizi saqlanadi!" },
  { cat: "🌍 Dunyo", d: 2, q: "Eyfel minorasi qaysi shaharda joylashgan?", a: ["Parij", "London", "Rim", "Berlin"], f: "Yozda issiqdan Eyfel minorasi 15 sm gacha baland bo'lib qoladi!" },
  { cat: "🌍 Dunyo", d: 1, q: "Qaysi qit'ada pingvinlar eng ko'p yashaydi?", a: ["Antarktida", "Afrika", "Yevropa", "Osiyo"], f: "Imperator pingvinlari -60°C sovuqqa ham dosh beradi." },

  // ===== 🇺🇿 O'ZBEKISTON =====
  { cat: "🇺🇿 O'zbekiston", d: 1, q: "O'zbekiston mustaqilligi qaysi yilda e'lon qilingan?", a: ["1991", "1989", "1993", "1995"], f: "Mustaqillik kuni har yili 1-sentabrda nishonlanadi." },
  { cat: "🇺🇿 O'zbekiston", d: 1, q: "O'zbekistonning poytaxti qaysi shahar?", a: ["Toshkent", "Samarqand", "Buxoro", "Namangan"], f: "Toshkent metrosi Markaziy Osiyodagi birinchi metro — 1977-yilda ochilgan." },
  { cat: "🇺🇿 O'zbekiston", d: 1, q: "Registon maydoni qaysi shaharda joylashgan?", a: ["Samarqand", "Xiva", "Buxoro", "Qo'qon"], f: "Registon — 'qumli joy' degan ma'noni anglatadi." },
  { cat: "🇺🇿 O'zbekiston", d: 2, q: "Ichan qal'a qaysi shaharda joylashgan?", a: ["Xiva", "Buxoro", "Termiz", "Andijon"], f: "Ichan qal'a 1990-yilda O'zbekistonda birinchi bo'lib UNESCO ro'yxatiga kiritilgan." },
  { cat: "🇺🇿 O'zbekiston", d: 2, q: "O'zbekiston nechta viloyatdan iborat?", a: ["12", "10", "14", "9"], f: "12 ta viloyatdan tashqari Qoraqalpog'iston Respublikasi va Toshkent shahri ham bor." },
  { cat: "🇺🇿 O'zbekiston", d: 2, q: "Amir Temur qaysi shaharda tug'ilgan?", a: ["Shahrisabz (Kesh)", "Samarqand", "Buxoro", "Termiz"], f: "Shahrisabzdagi Oqsaroy peshtoqining balandligi 38 metrdan oshgan." },
  { cat: "🇺🇿 O'zbekiston", d: 2, q: "'Xamsa' asarining muallifi kim?", a: ["Alisher Navoiy", "Zahiriddin Bobur", "Abdulla Qodiriy", "Ogahiy"], f: "Navoiy 'Xamsa'ni taxminan 2 yilda yozib tugatgan — unda 5 ta doston bor!" },
  { cat: "🇺🇿 O'zbekiston", d: 2, q: "'Boburnoma' asarini kim yozgan?", a: ["Zahiriddin Muhammad Bobur", "Alisher Navoiy", "Mirzo Ulug'bek", "Amir Temur"], f: "Bobur Hindistonda Boburiylar sulolasiga asos solgan — ular 300 yildan ortiq hukmronlik qilgan." },
  { cat: "🇺🇿 O'zbekiston", d: 3, q: "Mirzo Ulug'bek rasadxonasi qaysi shaharda?", a: ["Samarqand", "Buxoro", "Toshkent", "Xiva"], f: "Ulug'bek yilning uzunligini zamonaviy hisobdan bor-yo'g'i ~1 daqiqa farq bilan hisoblagan!" },
  { cat: "🇺🇿 O'zbekiston", d: 3, q: "'O'tkan kunlar' romani muallifi kim?", a: ["Abdulla Qodiriy", "Cho'lpon", "Oybek", "G'afur G'ulom"], f: "'O'tkan kunlar' — o'zbek adabiyotidagi birinchi roman hisoblanadi." },
  { cat: "🇺🇿 O'zbekiston", d: 3, q: "Algebra fanining asoschilaridan biri bo'lgan buyuk olim kim?", a: ["Al-Xorazmiy", "Ibn Sino", "Beruniy", "Farg'oniy"], f: "'Algoritm' so'zi Al-Xorazmiy nomidan kelib chiqqan!" },
  { cat: "🇺🇿 O'zbekiston", d: 3, q: "'Tib qonunlari' asarini kim yozgan?", a: ["Ibn Sino", "Al-Xorazmiy", "Beruniy", "Imom Buxoriy"], f: "Ibn Sinoning bu kitobi Yevropada 500 yildan ortiq tibbiyot darsligi bo'lgan." },
  { cat: "🇺🇿 O'zbekiston", d: 3, q: "O'zbekiston 'ikki karra dengizga chiqa olmaydigan' davlat (qo'shnilari ham dengizsiz). Dunyoda yana qaysi davlat shunday?", a: ["Lixtenshteyn", "Shveytsariya", "Mo'g'uliston", "Avstriya"], f: "Dunyoda faqat 2 ta shunday davlat bor: O'zbekiston va Lixtenshteyn!" },

  // ===== 🔬 FAN =====
  { cat: "🔬 Fan", d: 1, q: "Quyosh tizimidagi eng katta sayyora qaysi?", a: ["Yupiter", "Saturn", "Yer", "Neptun"], f: "Yupiterga 1300 dan ortiq Yer sig'ib ketadi!" },
  { cat: "🔬 Fan", d: 1, q: "Suv necha gradusda qaynaydi (dengiz sathida)?", a: ["100°C", "90°C", "120°C", "80°C"], f: "Everest cho'qqisida suv atigi ~70°C da qaynaydi!" },
  { cat: "🔬 Fan", d: 1, q: "Qaysi sayyora 'Qizil sayyora' deb ataladi?", a: ["Mars", "Venera", "Merkuriy", "Yupiter"], f: "Mars qizil, chunki tuprog'ida zanglagan temir ko'p." },
  { cat: "🔬 Fan", d: 2, q: "Inson tanasidagi eng katta organ qaysi?", a: ["Teri", "Jigar", "O'pka", "Miya"], f: "Kattalar terisining og'irligi taxminan 3-4 kg keladi!" },
  { cat: "🔬 Fan", d: 2, q: "Katta yoshli odamda nechta suyak bor?", a: ["206", "180", "250", "300"], f: "Chaqaloqlarda 300 ga yaqin suyak bo'ladi — o'sgan sari ular birlashadi." },
  { cat: "🔬 Fan", d: 2, q: "Suvning kimyoviy formulasi qanday?", a: ["H₂O", "CO₂", "O₂", "NaCl"], f: "Yer yuzasining taxminan 71 foizi suv bilan qoplangan." },
  { cat: "🔬 Fan", d: 2, q: "Yorug'lik tezligi taxminan qancha?", a: ["300 000 km/s", "30 000 km/s", "3 000 km/s", "3 000 000 km/s"], f: "Quyosh nuri Yerga taxminan 8 daqiqa 20 soniyada yetib keladi." },
  { cat: "🔬 Fan", d: 2, q: "Quyosh tizimida Quyoshga eng yaqin sayyora qaysi?", a: ["Merkuriy", "Venera", "Mars", "Yer"], f: "Lekin eng issiq sayyora Merkuriy emas, Venera — u yerda 460°C!" },
  { cat: "🔬 Fan", d: 3, q: "Olmos qaysi kimyoviy elementdan tashkil topgan?", a: ["Uglerod", "Kremniy", "Temir", "Kislorod"], f: "Qalam grafiti ham olmos kabi uglerod — faqat atomlari boshqacha joylashgan!" },
  { cat: "🔬 Fan", d: 3, q: "Venera sayyorasida bir kun (o'z o'qi atrofida aylanish) bir yildan...?", a: ["Uzunroq", "Qisqaroq", "Teng", "Ikki baravar qisqa"], f: "Venera o'z o'qi atrofida Quyosh atrofidan ham sekinroq aylanadi!" },
  { cat: "🔬 Fan", d: 3, q: "Davriy jadvalda 'Au' qaysi element?", a: ["Oltin", "Kumush", "Alyuminiy", "Mis"], f: "'Au' lotincha 'aurum' (oltin) so'zidan olingan. Oltin hech qachon zanglamaydi!" },
  { cat: "🔬 Fan", d: 3, q: "Inson DNKsi bananning DNKsiga taxminan necha foiz o'xshash?", a: ["~60%", "~5%", "~99%", "~25%"], f: "Ko'p genlar hujayra ishlashi uchun barcha tirik mavjudotlarda umumiy!" },
  { cat: "🔬 Fan", d: 1, q: "Yer Quyosh atrofini necha kunda aylanib chiqadi?", a: ["365 kun", "30 kun", "24 kun", "100 kun"], f: "Aniqrog'i 365,25 kun — shuning uchun har 4 yilda kabisa yili bo'ladi." },

  // ===== 🐙 HAYVONLAR =====
  { cat: "🐙 Hayvonlar", d: 1, q: "Eng tez yuguradigan quruqlik hayvoni qaysi?", a: ["Gepard", "Sher", "Ot", "Bo'ri"], f: "Gepard 3 soniyada soatiga 100 km tezlikka chiqa oladi!" },
  { cat: "🐙 Hayvonlar", d: 1, q: "Dunyodagi eng katta hayvon qaysi?", a: ["Ko'k kit", "Fil", "Akula", "Jirafa"], f: "Ko'k kitning yuragi kichik avtomobil kattaligida bo'ladi!" },
  { cat: "🐙 Hayvonlar", d: 2, q: "Sakkizoyoqning nechta yuragi bor?", a: ["3", "1", "2", "8"], f: "Sakkizoyoqning qoni ko'k rangda!" },
  { cat: "🐙 Hayvonlar", d: 2, q: "Qaysi hayvon boshqa hayvonlarga qaraganda eng uzoq uxlaydi?", a: ["Koala", "Mushuk", "It", "Ot"], f: "Koala kuniga 18-22 soatgacha uxlaydi!" },
  { cat: "🐙 Hayvonlar", d: 2, q: "Qaysi qush orqaga uchishi mumkin?", a: ["Kolibri", "Burgut", "Kaptar", "Qarg'a"], f: "Kolibrining qanoti soniyasiga 50-80 marta qoqiladi." },
  { cat: "🐙 Hayvonlar", d: 2, q: "Jirafaning bo'ynida nechta umurtqa bor?", a: ["7", "20", "15", "3"], f: "Odamda ham bo'yinda 7 ta umurtqa — faqat jirafaniki ancha uzun!" },
  { cat: "🐙 Hayvonlar", d: 3, q: "Qaysi hayvonning barmoq izlari odamnikiga juda o'xshaydi?", a: ["Koala", "Maymun", "Ayiq", "Yenot"], f: "Koala barmoq izlarini mikroskopsiz odamnikidan ajratish qiyin!" },
  { cat: "🐙 Hayvonlar", d: 3, q: "Qaysi hayvon hech qachon sakray olmaydi?", a: ["Fil", "Kenguru", "Mushuk", "Quyon"], f: "Fil og'ir bo'lgani uchun to'rt oyog'ini birdan yerdan uzolmaydi." },
  { cat: "🐙 Hayvonlar", d: 1, q: "Asalni qaysi hasharot tayyorlaydi?", a: ["Asalari", "Chumoli", "Kapalak", "Ninachi"], f: "Asal hech qachon buzilmaydi — arxeologlar 3000 yillik yeyiladigan asal topishgan!" },
  { cat: "🐙 Hayvonlar", d: 3, q: "Flamingolar nima uchun pushti rangda?", a: ["Ovqatidagi pigmentlar tufayli", "Quyosh tufayli", "Tug'ilishdan shunday", "Suv rangi tufayli"], f: "Flamingolar tug'ilganda kulrang-oq bo'ladi!" },
  { cat: "🐙 Hayvonlar", d: 2, q: "Qaysi dengiz hayvonining miyasi yo'q?", a: ["Meduza", "Delfin", "Akula", "Kit"], f: "Meduzalar 500 million yildan ko'proq vaqtdan beri yashaydi — dinozavrlardan ham oldin!" },

  // ===== ⚽ SPORT =====
  { cat: "⚽ Sport", d: 1, q: "Futbol jamoasida maydonda nechta o'yinchi bo'ladi?", a: ["11", "10", "9", "12"], f: "Futbol dunyodagi eng ommabop sport — 4 milliarddan ortiq muxlisi bor." },
  { cat: "⚽ Sport", d: 1, q: "Olimpiada o'yinlari necha yilda bir marta o'tkaziladi?", a: ["4", "2", "3", "5"], f: "Olimpiada halqalari 5 qit'aning birligini bildiradi." },
  { cat: "⚽ Sport", d: 2, q: "O'zbekiston terma jamoasi futbol bo'yicha birinchi marta qaysi Jahon chempionatiga yo'llanma oldi?", a: ["2026", "2018", "2022", "2014"], f: "2026 Jahon chempionati AQSh, Kanada va Meksikada o'tkaziladi." },
  { cat: "⚽ Sport", d: 2, q: "Basketbolda bitta jamoadan maydonda nechta o'yinchi bo'ladi?", a: ["5", "6", "7", "4"], f: "Basketbolni 1891-yilda o'qituvchi Jeyms Neysmit ixtiro qilgan — savat sifatida shaftoli qutisi ishlatilgan!" },
  { cat: "⚽ Sport", d: 2, q: "Shaxmat taxtasida nechta katak bor?", a: ["64", "100", "81", "48"], f: "Shaxmatda birinchi 4 yurishdan keyin 288 milliarddan ortiq turli pozitsiya bo'lishi mumkin!" },
  { cat: "⚽ Sport", d: 3, q: "Marafon masofasi qancha?", a: ["42,195 km", "40 km", "45 km", "21,1 km"], f: "Bu masofa 1908-yil London Olimpiadasida qirol oilasining iltimosi bilan belgilangan." },
  { cat: "⚽ Sport", d: 3, q: "Tennisda '0' ochko qanday ataladi?", a: ["Love", "Zero", "Nil", "Null"], f: "Ehtimol fransuzcha 'l'oeuf' (tuxum) so'zidan — tuxum 0 ga o'xshaydi!" },

  // ===== 🎬 KINO, ANIME, MUSIQA =====
  { cat: "🎬 Kino & Anime", d: 1, q: "'Naruto' animesining bosh qahramoni qaysi qishloqdan?", a: ["Konoha (Barglar)", "Suna (Qum)", "Kiri (Tuman)", "Iva (Tosh)"], f: "Naruto manga sifatida 15 yil davomida chiqqan (1999–2014)." },
  { cat: "🎬 Kino & Anime", d: 1, q: "'One Piece'dagi Luffy nima yeb rezina tanali bo'lib qolgan?", a: ["Shayton mevasi", "Sehrli qo'ziqorin", "Oltin olma", "Dengiz o'ti"], f: "One Piece — tarixdagi eng ko'p sotilgan manga seriyasi!" },
  { cat: "🎬 Kino & Anime", d: 2, q: "'Pikachu' qaysi franshizaning qahramoni?", a: ["Pokemon", "Digimon", "Dragon Ball", "Sailor Moon"], f: "Pokemon — tarixdagi eng daromadli media franshiza." },
  { cat: "🎬 Kino & Anime", d: 2, q: "'Ruhlar olib ketgan' (Spirited Away) animatsiyasini qaysi studiya yaratgan?", a: ["Studio Ghibli", "Disney", "Pixar", "Toei"], f: "Bu film 2003-yilda 'Oskar' mukofotini olgan." },
  { cat: "🎬 Kino & Anime", d: 2, q: "'Titanik' filmining rejissyori kim?", a: ["Jeyms Kemeron", "Stiven Spilberg", "Kristofer Nolan", "Jorj Lukas"], f: "'Titanik' 11 ta 'Oskar' mukofotini olgan — bu rekord!" },
  { cat: "🎬 Kino & Anime", d: 3, q: "'Attack on Titan'da odamlar qanday yashaydi?", a: ["Ulkan devorlar ichida", "Er ostida", "Orolda", "Osmonda"], f: "Asl yaponcha nomi 'Shingeki no Kyojin' — 'Hujum qiluvchi gigantlar'." },
  { cat: "🎬 Kino & Anime", d: 3, q: "Pianinoda nechta klavish bor (standart)?", a: ["88", "64", "100", "76"], f: "52 ta oq va 36 ta qora klavish." },
  { cat: "🎬 Kino & Anime", d: 1, q: "Mikki Maus qanday hayvon?", a: ["Sichqon", "Mushuk", "Quyon", "Ayiq"], f: "Mikki Mausning birinchi ovozini Uolt Disneyning o'zi bergan!" },

  // ===== 🍕 OVQAT =====
  { cat: "🍕 Ovqat", d: 1, q: "Pitsa qaysi davlatda paydo bo'lgan?", a: ["Italiya", "AQSh", "Fransiya", "Gretsiya"], f: "'Margarita' pitsasi qirolicha Margarita sharafiga nomlangan." },
  { cat: "🍕 Ovqat", d: 1, q: "Sushi qaysi davlatning milliy taomi?", a: ["Yaponiya", "Xitoy", "Koreya", "Tailand"], f: "Dastlab sushi baliqni guruchda saqlash usuli bo'lgan." },
  { cat: "🍕 Ovqat", d: 2, q: "Shokolad qaysi o'simlikdan olinadi?", a: ["Kakao", "Kofe", "Yong'oq", "Vanil"], f: "Qadimgi Mayya xalqi kakao donalarini pul sifatida ishlatgan!" },
  { cat: "🍕 Ovqat", d: 2, q: "Qaysi meva aslida rezavor (berry) hisoblanadi?", a: ["Banan", "Qulupnay", "Malina", "Olcha"], f: "Ilmiy jihatdan qulupnay rezavor emas, lekin banan — rezavor!" },
  { cat: "🍕 Ovqat", d: 3, q: "Kartoshka dastlab qaysi qit'adan tarqalgan?", a: ["Janubiy Amerika", "Yevropa", "Osiyo", "Afrika"], f: "Kartoshka 1995-yilda koinotda o'stirilgan birinchi sabzavot bo'ldi!" },
  { cat: "🍕 Ovqat", d: 2, q: "Osh (palov) uchun eng ko'p ishlatiladigan sabzavot qaysi?", a: ["Sabzi", "Kartoshka", "Karam", "Bodring"], f: "O'zbek palovi 2016-yilda UNESCO nomoddiy madaniy merosi ro'yxatiga kiritilgan!" },

  // ===== 💻 TEXNIKA =====
  { cat: "💻 Texnika", d: 1, q: "'WWW' nima degani?", a: ["World Wide Web", "World Web Wire", "Wide World Web", "Web World Wide"], f: "Birinchi veb-sayt 1991-yilda ishga tushgan va u hozir ham ishlaydi!" },
  { cat: "💻 Texnika", d: 2, q: "Birinchi iPhone qaysi yilda chiqqan?", a: ["2007", "2005", "2010", "2003"], f: "Birinchi iPhoneda ilovalar do'koni (App Store) ham bo'lmagan!" },
  { cat: "💻 Texnika", d: 2, q: "Kompyuterda 1 bayt necha bitga teng?", a: ["8", "10", "4", "16"], f: "'Bit' so'zi 'binary digit' — ikkilik raqam degan ma'noni anglatadi." },
  { cat: "💻 Texnika", d: 3, q: "Telegram messenjerini kim(lar) asos solgan?", a: ["Durov aka-ukalar", "Mark Sukerberg", "Ilon Mask", "Bill Geyts"], f: "Telegram 2013-yilda ishga tushgan va hozir 1 milliardga yaqin foydalanuvchisi bor." },
  { cat: "💻 Texnika", d: 3, q: "Birinchi kompyuter 'bagi' (xatosi) aslida nima bo'lgan?", a: ["Haqiqiy kuya (hasharot)", "Virus", "Elektr uzilishi", "Noto'g'ri kod"], f: "1947-yilda kompyuter ichidan haqiqiy kuya topilgan — u daftarga yopishtirilgan!" },

  // ===== 🧩 MANTIQ =====
  { cat: "🧩 Mantiq", d: 1, q: "Bir haftada necha soat bor?", a: ["168", "144", "120", "180"], f: "Odam hayotining taxminan uchdan bir qismini uxlab o'tkazadi." },
  { cat: "🧩 Mantiq", d: 1, q: "Qaysi oyda eng kam kun bor?", a: ["Fevral", "Aprel", "Iyun", "Noyabr"], f: "Aslida HAMMA oylarda 28 kun bor! 😄" },
  { cat: "🧩 Mantiq", d: 2, q: "2, 4, 8, 16, ... Keyingi son qaysi?", a: ["32", "24", "20", "18"], f: "Har safar ikki baravar! Qog'ozni 42 marta buklasang, qalinligi Oygacha yetardi." },
  { cat: "🧩 Mantiq", d: 2, q: "Poygada ikkinchi o'rindagini quvib o'tsang, nechanchi o'rinda bo'lasan?", a: ["Ikkinchi", "Birinchi", "Uchinchi", "Oxirgi"], f: "Ko'pchilik 'birinchi' deb javob beradi — sen-chi? 😏" },
  { cat: "🧩 Mantiq", d: 2, q: "Fermerda 17 ta qo'y bor edi. 9 tasidan boshqasi qochib ketdi. Nechtasi qoldi?", a: ["9", "8", "17", "0"], f: "'9 tasidan boshqasi' — ya'ni 9 tasi qoldi! Diqqat — aqlning kaliti." },
  { cat: "🧩 Mantiq", d: 3, q: "1 dan 100 gacha bo'lgan sonlar yig'indisi nechaga teng?", a: ["5050", "5000", "10000", "4950"], f: "Matematik Gauss buni 9 yoshida bir necha soniyada hisoblagan: 50 × 101 = 5050!" },
  { cat: "🧩 Mantiq", d: 3, q: "Soat 3:15 da soat va daqiqa millari orasidagi burchak necha gradus?", a: ["7,5°", "0°", "15°", "30°"], f: "Soat mili ham harakatlanadi — 15 daqiqada u 7,5° siljiydi!" },
  { cat: "🧩 Mantiq", d: 3, q: "Qaysi so'z o'zbek alifbosida doimo noto'g'ri yoziladi?", a: ["'Noto'g'ri' so'zi", "'To'g'ri' so'zi", "'Alifbo' so'zi", "Bunday so'z yo'q"], f: "Topishmoq! 'Noto'g'ri' so'zi har doim 'noto'g'ri' deb yoziladi 😄" },
  { cat: "🧩 Mantiq", d: 2, q: "Uchta olma bor edi, ikkitasini olding. Senda nechta olma bor?", a: ["2", "1", "3", "0"], f: "Sen ikkitasini OLDING — demak ular senda! 🍎🍎" },

  // ===== 😂 ISHONMAYSAN, LEKIN ROST! =====
  { cat: "😂 Ishonmaysan!", d: 2, q: "Qaysi hayvonning ko'zi miyasidan kattaroq?", a: ["Tuyaqush", "Fil", "Ot", "Boyo'g'li"], f: "Tuyaqushning ko'zi uning miyasidan kattaroq! 🐦" },
  { cat: "😂 Ishonmaysan!", d: 2, q: "Ko'zni ochiq holda aksirish mumkinmi?", a: ["Deyarli mumkin emas — ko'z o'zi yumiladi", "Ha, juda oson", "Faqat kechasi", "Faqat bolalar qila oladi"], f: "Aksirish refleksi ko'z qovoqlarini avtomatik yumadi." },
  { cat: "😂 Ishonmaysan!", d: 3, q: "Kleopatra qaysi voqeaga yaqinroq davrda yashagan?", a: ["Oyga qo'nishga", "Piramidalar qurilishiga", "Ikkalasiga teng", "Hech biriga"], f: "Giza piramidalari Kleopatradan ~2500 yil oldin qurilgan, Oyga qo'nish esa undan ~2000 yil keyin!" },
  { cat: "😂 Ishonmaysan!", d: 2, q: "Bir odam kuniga o'rtacha necha marta ko'z qisib-ochadi (pirpiratadi)?", a: ["15 000 ga yaqin", "100 ga yaqin", "1 000 ga yaqin", "1 milliondan ortiq"], f: "Ko'z pirpiratish uchun bor-yo'g'i 0,1–0,4 soniya ketadi." },
  { cat: "😂 Ishonmaysan!", d: 3, q: "Oksford universiteti va Atsteklar imperiyasidan qaysi biri qadimiyroq?", a: ["Oksford universiteti", "Atsteklar imperiyasi", "Bir vaqtda", "Bilib bo'lmaydi"], f: "Oksfordda o'qitish 1096-yildayoq boshlangan, Tenochtitlan esa 1325-yilda qurilgan!" },
  { cat: "😂 Ishonmaysan!", d: 1, q: "Qaysi hayvon tik turib uxlay oladi?", a: ["Ot", "Mushuk", "It", "Quyon"], f: "Otlar oyoqlarini 'qulflab' tik turgan holda mudray oladi! 🐴" },
  { cat: "😂 Ishonmaysan!", d: 3, q: "Shotlandiyaning milliy hayvoni qaysi?", a: ["Yakkashox (unikorn)", "Sher", "Burgut", "Bug'u"], f: "Ha, haqiqatan ham! Afsonaviy unikorn Shotlandiya ramzi 🦄" },
  { cat: "😂 Ishonmaysan!", d: 2, q: "Muzqaymoq iste'mol qilganda boshning birdan og'rishi nima deyiladi?", a: ["'Miya muzlashi'", "'Sovuq ta'sir'", "'Muz zarbasi'", "'Qor shoki'"], f: "Tanglayni tilga bosib tursang, og'riq tezroq o'tadi!" },
];

if (typeof module !== "undefined") module.exports = QUESTIONS;
