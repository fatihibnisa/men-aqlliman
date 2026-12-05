// =====================================================
//  MAVZULAR: bitta mexanika, 4 xil "libos"
//  Har bir mavzu: rollar nomi, rasmlar, bosqich nomlari va hikoya matnlari
// =====================================================

// Mexanikalar va qaysi tomonga tegishli
export const MECH = {
  oddiy:        { side: "good" },
  tergovchi:    { side: "good", night: true },
  himoyachi:    { side: "good", night: true },
  rahbar:       { side: "good" },
  sirchi:       { side: "good", night: true },
  kuzatuvchi:   { side: "good", night: true },
  chalgituvchi: { side: "good", night: true },
  qasoskor:     { side: "good" },
  boglovchi:    { side: "good", night: true },
  boshliq:      { side: "evil", night: true },
  azo:          { side: "evil", night: true },
  niqoblovchi:  { side: "evil", night: true },
  aygoqchi:     { side: "evil", night: true },
  masxaraboz:   { side: "neutral" },
  yolgiz:       { side: "neutral", night: true },
  omon:         { side: "neutral" },
};

// Har bir mexanika nima qilishi (barcha mavzular uchun umumiy tushuntirish)
export const HOW = {
  oddiy: "Maxsus kuching yo'q. Kunduzi bahslash, shubhalilarni top va ovoz ber.",
  tergovchi: "Har tunda bitta odamni tekshirasan: u yovuzlardanmi yoki yo'qmi.",
  himoyachi: "Har tunda bitta odamni himoya qilasan. Bir odamni ketma-ket 2 tun himoya qila olmaysan, o'zingni esa faqat 1 marta.",
  rahbar: "Kunduzgi ovozing 2 ta hisoblanadi. Bir marta ovoz berishni bekor qila olasan.",
  sirchi: "Har tunda bitta odamning ANIQ rolini bilib olasan. Lekin u sezib qolishi mumkin (30%).",
  kuzatuvchi: "Har tunda bitta odamni kuzatasan va unikiga kim kelganini ko'rasan.",
  chalgituvchi: "Har tunda bitta odamni band qilasan: u hech narsa qila olmaydi, unga ham hech kim hech narsa qila olmaydi.",
  qasoskor: "Seni chiqarishsa, o'zing bilan bitta odamni olib ketasan.",
  boglovchi: "Birinchi tunda ikki odamni juftlaysan. Biri chiqsa, ikkinchisi ham chiqadi.",
  boshliq: "Yovuzlar boshlig'isan. Tunda kim chiqarilishini oxirgi bo'lib sen hal qilasan. Tekshiruvda 'toza' ko'rinasan.",
  azo: "Yovuzlar to'dasidansan. Tunda kim chiqarilishi uchun ovoz berasan. Sheriklaring bilan shu chatda yozishishing mumkin.",
  niqoblovchi: "Yovuzlar to'dasidansan. Har tunda bitta sherigingni tekshiruvdan yashirasan.",
  aygoqchi: "Yovuzlar to'dasidansan. Har tunda bitta odam tergovchi yoki yo'qligini bilib olasan.",
  masxaraboz: "Kunduzi ovoz bilan chiqarilsang — YUTASAN! O'zingni ozgina shubhali tut.",
  yolgiz: "Hammaga qarshisan. Har tunda o'zing bitta odamni chiqarasan. Oxirgi qolsang yutasan.",
  omon: "Oxirigacha qolsang yutasan. 2 ta himoya tumoring bor — tunda seni saqlaydi.",
};

export const SIDE_NAME = { good: "Yaxshilar", evil: "Yovuzlar", neutral: "Yolg'iz" };

// r(name, emoji, phrase, img?) — img bo'lmasa, rasm o'rniga katta emoji chiqadi
const r = (name, emoji, phrase, img = null) => ({ name, emoji, phrase, img });

export const THEMES = {
  // ---------------------------------------------------------------
  mahalla: {
    id: "mahalla",
    title: "🏘️ Mahalla siri",
    cover: "fon_mahalla_tun.jpg",
    morningImg: "fon_tong.jpg",
    nightImg: "fon_mahalla_tun.jpg",
    team: { good: "Mahalla", evil: "O'g'rilar to'dasi", neutral: "Yolg'iz" },
    night: "Tun",
    day: "Mahalla yig'ini",
    nightStart: [
      "🌙 Mahallaga tun cho'kdi... Itlar ham uxladi. Lekin hamma ham emas 😏",
      "🌙 Chiroqlar o'chdi. Faqat semechka po'chog'i shitirlayapti...",
      "🌙 Tun. Mahalla uxladi. Kimdir esa endi uyg'ondi 🕵️",
    ],
    morning: [
      "🌅 Tong otdi! Xo'rozlar qichqirdi, qo'shnilar darvozadan bosh chiqardi...",
      "☀️ Ertalab mahallada g'ala-g'ovur! Hamma bir-biriga qarab turibdi...",
    ],
    out: [
      "😱 <b>{name}</b> ertalab darvozadan chiqmadi... Semechka po'chog'i qoldi, xolos 🌻",
      "🐕 Kechasi itlar rosa vovulladi. Ertalab qarasak — <b>{name}</b> yo'q!",
      "🚪 <b>{name}</b>ning darvozasi lang ochiq qolibdi. U mahallani tark etdi...",
    ],
    voted: [
      "🗳️ Mahalla qaror qildi! <b>{name}</b> mahalladan haydaldi 🚶",
      "👴 Oqsoqollar bosh chayqadi... <b>{name}</b> chamadonini olib ketdi 🧳",
    ],
    roles: {
      oddiy: r("Skameykadagi semechkachi", "🌻", "Men hech narsa ko'rmadim... lekin hammasini bilaman", "mahalla_oddiy.jpg"),
      tergovchi: r("Hammani taniydigan uchastkovoy", "🚨", "Hujjatlaringizni ko'rsating, fuqaro!", "mahalla_tergovchi.jpg"),
      himoyachi: r("Ukolchi opa", "💉", "Qimirlama, og'rimaydi!", "mahalla_himoyachi.jpg"),
      rahbar: r("Hassali bobo", "🦯", "Bizning zamonimizda bunaqa emasdi!", "mahalla_rahbar.jpg"),
      sirchi: r("\"Mahalla radiosi\" xola", "📻", "Men sizga aytmadim, xo'pmi?", "mahalla_sirchi.jpg"),
      kuzatuvchi: r("Devordan mo'ralovchi", "👀", "Bo'ynim cho'zilib ketdi, lekin ko'rdim!", "mahalla_kuzatuvchi.jpg"),
      chalgituvchi: r("\"Bir pas\" Damas haydovchisi", "🚐", "Yo'lda yana 3 kishini olamiz!", "mahalla_chalgituvchi.jpg"),
      qasoskor: r("Belbog'li polvon", "🤼", "Yolg'iz ketmayman!", "mahalla_qasoskor.jpg"),
      boglovchi: r("Tinim bilmas sovchi xola", "💍", "Bir-biringizga juda yarashasiz-da!"),
      boshliq: r("Tovuq qiroli", "🐔", "Tovuq — bahona, maqsad — mahalla!"),
      azo: r("Shaftoli o'g'risi", "🍑", "Shaftoli o'zi qo'limga tushdi"),
      niqoblovchi: r("\"Hammasi qonuniy\" aka", "🧑‍⚖️", "Mijozim o'sha kecha uyda televizor ko'rgan"),
      aygoqchi: r("Daraxtdagi ayg'oqchi", "🌳", "Bu yerdan hamma narsa ko'rinadi"),
      masxaraboz: r("Askiyachi", "🎤", "Meni haydasangiz, to'yga boraman!"),
      yolgiz: r("Zanjirdan chiqqan Bo'ribosar", "🐕", "Vov! 🐾"),
      omon: r("Nasiya do'konchi", "🧾", "Avval qarzingizni bering, keyin ovoz bering!"),
    },
  },

  // ---------------------------------------------------------------
  maktab: {
    id: "maktab",
    title: "🏫 Sinf siri",
    cover: "fon_maktab.jpg",
    morningImg: "fon_maktab.jpg",
    nightImg: "fon_tun.jpg",
    team: { good: "Sinf", evil: "Shpargalkachilar", neutral: "Yolg'iz" },
    night: "Tanaffus",
    day: "Sinf yig'ilishi",
    nightStart: [
      "🔔 Tanaffus! Hamma koridorga chiqdi... Kimdir esa partalar orasida yuribdi 👀",
      "🔔 Qo'ng'iroq chalindi! Sinf bo'shadi. Shpargalkachilar ishga tushdi 📝",
    ],
    morning: [
      "🔔 Dars boshlandi! Hamma joyiga o'tirdi... Lekin bitta parta bo'shmi?",
      "📚 Ustoz jurnalni ochdi. Sinfda pichir-pichir...",
    ],
    out: [
      "😱 <b>{name}</b> direktorga chaqirildi! Portfeli partada qoldi 🎒",
      "📞 <b>{name}</b>ning ota-onasi maktabga chaqirildi! U bugun darsga qaytmaydi 😬",
      "🚪 <b>{name}</b> uyga jo'natildi. Sinf jim bo'lib qoldi...",
    ],
    voted: [
      "🗳️ Sinf qaror qildi! <b>{name}</b> doska oldiga chiqarildi va... uyga jo'natildi 🏠",
      "📒 Starosta jurnalga yozdi: <b>{name}</b> — sinfdan chiqarildi!",
    ],
    roles: {
      oddiy: r("\"Men tayyorlanmagandim\" o'quvchi", "🙋", "Ustoz, bugun meni so'ramang...", "maktab_oddiy.jpg"),
      tergovchi: r("Portfel tintuvchi zavuch", "🔍", "Qani, yengingni ko'rsat-chi!", "maktab_tergovchi.jpg"),
      himoyachi: r("Yod surtuvchi hamshira", "🧴", "Yod surtsak, o'tib ketadi", "maktab_himoyachi.jpg"),
      rahbar: r("Jurnal ko'taruvchi starosta", "📒", "Ustoz kelyapti! Hamma joyiga!", "maktab_rahbar.jpg"),
      sirchi: r("\"Sinf radiosi\"", "🎙️", "Bilasanmi, nima bo'libdi?!", "maktab_sirchi.jpg"),
      kuzatuvchi: r("Latta ushlagan navbatchi", "🧽", "Men bu yerda ishlayapman, ko'rib turibman", "maktab_kuzatuvchi.jpg"),
      chalgituvchi: r("Mahalliy Messi", "⚽", "Bitta gol uramiz, keyin qaytamiz!", "maktab_chalgituvchi.jpg"),
      qasoskor: r("Fizrukning sevimlisi", "💪", "Kim men bilan 10 ta otjimaniya?", "maktab_qasoskor.jpg"),
      boglovchi: r("Bir partali egizak do'stlar", "👯", "Biz hamma joyga birga boramiz!", "maktab_boglovchi.jpg"),
      boshliq: r("Shpora-Don", "👑", "Menda hamma fanning javobi bor", "maktab_boshliq.jpg"),
      azo: r("Yengiga yozib oluvchi", "✍️", "Bu tatuirovka!", "maktab_azo.jpg"),
      niqoblovchi: r("\"Itim daftarimni yeb qo'ydi\"", "🐶", "Rost aytyapman, it yedi!", "maktab_niqoblovchi.jpg"),
      aygoqchi: r("Eshik tirqishidan qarovchi", "🚪", "Psst... zavuch kelyapti!", "maktab_aygoqchi.jpg"),
      masxaraboz: r("Doska yonining doimiy mehmoni", "🤡", "Yana men? Rahmat!", "maktab_masxaraboz.jpg"),
      yolgiz: r("Pirojki o'g'risi", "🥟", "Kim pirojki dedi?", "maktab_yolgiz.jpg"),
      omon: r("Oxirgi partadagi uyquchi", "😴", "Zzz... qo'ng'iroq chalindimi?", "maktab_omon.jpg"),
    },
  },

  // ---------------------------------------------------------------
  univer: {
    id: "univer",
    title: "🎓 Sessiya siri",
    cover: "fon_univer.jpg",
    morningImg: "fon_univer.jpg",
    nightImg: "fon_tun.jpg",
    team: { good: "Talabalar", evil: "Javob sotuvchilar", neutral: "Yolg'iz" },
    night: "Yotoqxona kechasi",
    day: "Dekanat yig'ilishi",
    nightStart: [
      "🌙 Yotoqxonada chiroqlar o'chdi... Faqat kimningdir noutbuki yonib turibdi 💻",
      "🌙 Kecha. Hamma sessiyaga tayyorlanyapti. Kimdir esa javob sotyapti 🕴️",
    ],
    morning: [
      "☀️ Tong! Talabalar kofe ichib, dekanatga yig'ildi ☕",
      "📢 Kanalda yangi post! Hamma telefoniga qarab qoldi...",
    ],
    out: [
      "😱 <b>{name}</b> akademik ta'tilga ketdi! Endi u to'yda ofitsiant 🍽️",
      "📚 <b>{name}</b>ni yiqitishdi! U qayta topshirish navbatida...",
      "🚪 <b>{name}</b>ning yotoqxonadagi karavoti bo'sh qoldi...",
    ],
    voted: [
      "🗳️ Dekanat qaror qildi! <b>{name}</b> o'qishdan chetlatildi 🎓❌",
      "📒 Starosta yozib qo'ydi: <b>{name}</b> — guruhdan chiqdi!",
    ],
    roles: {
      oddiy: r("Stipendiya kutuvchi", "💸", "Stipendiya qachon tushadi?", "univer_oddiy.jpg"),
      tergovchi: r("Ko'zoynakli dekan", "🤓", "Bu bahoni kim qo'ydi?!", "univer_tergovchi.jpg"),
      himoyachi: r("\"Ertaga kel\" ilmiy rahbar", "📜", "Bugun bandman, ertaga kel", "univer_himoyachi.jpg"),
      rahbar: r("Jurnal egasi starosta", "📒", "Kim yo'q? Yozib qo'yaman!", "univer_rahbar.jpg"),
      sirchi: r("Storis qo'yuvchi blogger", "📸", "Obuna bo'linglar!", "univer_sirchi.jpg"),
      kuzatuvchi: r("\"Soat 11 dan keyin kirmaysan\" komendant", "🔑", "Bu vaqtda qayerda yurding?!", "univer_kuzatuvchi.jpg"),
      chalgituvchi: r("Yotoqxona oshpazi", "🍚", "Kim sabzi to'g'raydi?", "univer_chalgituvchi.jpg"),
      qasoskor: r("Gapdon", "🎤", "Oxirgi so'zim 40 daqiqa davom etadi", "univer_qasoskor.jpg"),
      boglovchi: r("Kutubxonadagi Kupidon", "💘", "Kitob bahona, sevgi — maqsad", "univer_boglovchi.jpg"),
      boshliq: r("\"Kurs ishi 50 ming\" biznesmen", "🕴️", "Diplom ishi ham bor, chegirma bilan", "univer_boshliq.jpg"),
      azo: r("Javob tarqatuvchi", "📲", "Variant B, hammaga yubor!", "univer_azo.jpg"),
      niqoblovchi: r("Spravkachi", "🧾", "Menda spravka bor!", "univer_niqoblovchi.jpg"),
      aygoqchi: r("Anonim kanal admini", "📢", "Hamma sir bizning kanalda", "univer_aygoqchi.jpg"),
      masxaraboz: r("8-kurs talabasi", "🧓", "Nihoyat ozodman!", "univer_masxaraboz.jpg"),
      yolgiz: r("\"Qayta topshirasan!\" domla", "😤", "Bu javob emas, bu she'r!"),
      omon: r("Sessiya arvohi", "👻", "Men shu guruhdanmanmi?"),
    },
  },

  // ---------------------------------------------------------------
  ofis: {
    id: "ofis",
    title: "💼 Kompaniya siri",
    cover: "fon_ofis.jpg",
    morningImg: "fon_shahar.jpg",
    nightImg: "fon_ofis.jpg",
    team: { good: "Jamoa", evil: "Josuslar", neutral: "Yolg'iz" },
    night: "Ishdan keyin",
    day: "Ertalabki majlis",
    nightStart: [
      "🌙 Ofis chiroqlari o'chdi... Faqat bitta monitor yonib turibdi 🖥️",
      "🌙 Hamma uyga ketdi. Lekin lift hali ham yurib turibdi... 🛗",
    ],
    morning: [
      "☀️ Ertalab! Hamma kofe bilan majlis xonasiga yig'ildi ☕",
      "📊 Boss: \"Xo'sh...\" Majlis boshlandi!",
    ],
    out: [
      "📦 <b>{name}</b>ning stolida faqat karton quti va o'lgan gul qoldi 🥀",
      "🚫 <b>{name}</b>ning propuski ishlamay qoldi! U ishdan bo'shatildi",
      "😱 <b>{name}</b> \"boshqa filialga\" o'tkazildi... Hamma tushundi 😬",
    ],
    voted: [
      "🗳️ Majlis qaror qildi! <b>{name}</b> ishdan bo'shatildi 📦",
      "🧑‍💼 Boss: \"Xo'sh... <b>{name}</b>, siz bilan xayrlashamiz\"",
    ],
    roles: {
      oddiy: r("Excel jangchisi", "📊", "Formula yana buzildi!"),
      tergovchi: r("Shubhali tabassumli HR", "😁", "Biz bir oilamiz 😁"),
      himoyachi: r("Mayda harf o'quvchi yurist", "🔎", "Shartnomaning 47-bandiga qarang"),
      rahbar: r("\"Xo'sh...\" deb boshlovchi boss", "🧑‍💼", "Xo'sh... kim aybdor?"),
      sirchi: r("Kuler yonidagi g'iybatchi", "🚰", "Faqat sizga aytyapman..."),
      kuzatuvchi: r("100 kamerali qo'riqchi", "📹", "Kamerada hammasi bor"),
      chalgituvchi: r("Har juma tort olib keluvchi", "🎂", "Bugun kimningdir tug'ilgan kuni... aniq!"),
      qasoskor: r("Ariza yozib bo'lgan xodim", "📝", "Men ketyapman, lekin yolg'iz emas!"),
      boglovchi: r("Lift sevishganlari", "🛗", "9-qavatgacha sevib qoldik"),
      boshliq: r("Mister X", "🎩", "Men oddiy menejerman... shunchaki"),
      azo: r("Fleshka bilan yuruvchi", "💾", "Bu fleshkada faqat rasmlar bor"),
      niqoblovchi: r("Hisob \"to'g'rilovchi\" buxgalter", "🧮", "Raqamlar o'zi shunday chiqdi"),
      aygoqchi: r("Parolingizni biluvchi IT-shnik", "💻", "Parolingiz 12345 edi 😏"),
      masxaraboz: r("Dushanba dushmani", "😩", "Iltimos, meni bo'shatinglar!"),
      yolgiz: r("Kreslo ovchisi", "🪑", "Bu kreslo endi meniki"),
      omon: r("Bolnichniy chempioni", "🤒", "Bugun ham kelolmayman"),
    },
  },
};

// Har bir rolga rasm (<mavzu>_<mexanika>.jpg), mavzu ikonkasi va g'alaba rasmlari
for (const [id, t] of Object.entries(THEMES)) {
  t.icon = `ikon_${id}.png`;
  t.winGood = "fon_galaba_yaxshi.jpg";
  t.winEvil = "fon_galaba_yomon.jpg";
  for (const m of Object.keys(t.roles)) t.roles[m].img = `${id}_${m}.jpg`;
}

export const THEME_IDS = Object.keys(THEMES);
