import type { QuestionDef, TopicId } from "./types";

type Row = [
  image: string,
  text: string,
  options: [string, string, string, string],
  correctIndex: 0 | 1 | 2 | 3,
  explanation: string
];

function build(topicId: TopicId, rows: Row[]): QuestionDef[] {
  return rows.map(([image, text, options, correctIndex, explanation], i) => ({
    id: `${topicId}-${String(i + 1).padStart(3, "0")}`,
    topicId,
    image,
    text,
    options,
    correctIndex,
    explanation,
  }));
}

// ───────────────────────── World 1 · Desa Muslim ─────────────────────────

const adab = build("adab", [
  ["🍽️", "Sebelum makan, kita membaca…", ["Bismillah", "Alhamdulillah", "Astaghfirullah", "Subhanallah"], 0, "Sebelum makan kita membaca Bismillah supaya makanannya berkah."],
  ["✋", "Makan dan minum sebaiknya menggunakan tangan…", ["Kiri", "Kanan", "Dua-duanya", "Yang mana saja"], 1, "Rasulullah mengajarkan kita makan dan minum dengan tangan kanan."],
  ["👋", "Saat bertemu teman muslim, kita mengucapkan…", ["Halo!", "Selamat pagi", "Assalamu'alaikum", "Apa kabar?"], 2, "Assalamu'alaikum artinya mendoakan keselamatan untuk temanmu."],
  ["💬", "Jawaban dari salam \"Assalamu'alaikum\" adalah…", ["Wa'alaikumussalam", "Alhamdulillah", "Insya Allah", "Bismillah"], 0, "Salam dijawab dengan Wa'alaikumussalam, artinya semoga kamu juga selamat."],
  ["🤧", "Setelah bersin, kita mengucapkan…", ["Astaghfirullah", "Masya Allah", "Allahu Akbar", "Alhamdulillah"], 3, "Setelah bersin kita bersyukur dengan mengucap Alhamdulillah."],
  ["😊", "Jika teman bersin lalu mengucap Alhamdulillah, kita menjawab…", ["Yarhamukallah", "Wa'alaikumussalam", "Syafakallah", "Barakallah"], 0, "Yarhamukallah artinya semoga Allah menyayangimu."],
  ["🚪", "Masuk kamar mandi sebaiknya dengan kaki…", ["Kanan", "Kiri", "Dua-duanya", "Melompat"], 1, "Masuk kamar mandi dengan kaki kiri, keluar dengan kaki kanan."],
  ["👨‍👩‍👧", "Kepada orang tua, kita harus…", ["Membantah", "Cuek", "Patuh dan hormat", "Berteriak"], 2, "Anak shalih selalu patuh dan hormat kepada ayah dan ibu."],
  ["🥱", "Saat menguap, sebaiknya kita…", ["Bersuara keras", "Menutup mulut dengan tangan", "Membuka mulut lebar", "Tertawa"], 1, "Saat menguap kita menutup mulut dengan tangan agar sopan."],
  ["😴", "Sebelum tidur, sebaiknya kita…", ["Main HP", "Berdoa", "Makan banyak", "Berlari-lari"], 1, "Sebelum tidur kita berdoa agar dijaga Allah sepanjang malam."],
  ["🎁", "Jika diberi hadiah, kita mengucapkan…", ["Terima kasih", "Kurang banyak", "Biasa saja", "Tidak mau"], 0, "Anak yang baik selalu berterima kasih saat menerima sesuatu."],
  ["🗣️", "Berbicara dengan orang tua harus dengan suara…", ["Keras", "Membentak", "Lembut dan sopan", "Berbisik terus"], 2, "Kita berbicara lembut dan sopan kepada orang tua sebagai tanda hormat."],
  ["🪑", "Saat makan, sebaiknya kita…", ["Berdiri", "Berlari", "Duduk", "Tiduran"], 2, "Makan sambil duduk lebih sopan dan sehat."],
  ["🤝", "Jika berbuat salah kepada teman, kita harus…", ["Diam saja", "Minta maaf", "Lari", "Marah balik"], 1, "Anak pemberani adalah anak yang mau minta maaf saat salah."],
  ["🤲", "Menerima sesuatu dari orang lain sebaiknya dengan tangan…", ["Kiri", "Kanan", "Kaki", "Sikut"], 1, "Kita memberi dan menerima dengan tangan kanan."],
  ["📢", "Saat orang tua memanggil, kita harus…", ["Pura-pura tidak dengar", "Segera menjawab", "Lari keluar", "Diam saja"], 1, "Segera menjawab panggilan orang tua adalah tanda anak shalih."],
  ["🚪", "Sebelum masuk rumah orang lain, kita harus…", ["Langsung masuk", "Mengintip dulu", "Mengetuk pintu dan memberi salam", "Berteriak"], 2, "Ketuk pintu dan ucapkan salam dulu sebelum masuk rumah orang lain."],
  ["🍚", "Makanan di piring kita sebaiknya…", ["Dibuang", "Dihabiskan", "Dimainkan", "Ditinggalkan"], 1, "Menghabiskan makanan berarti kita bersyukur dan tidak mubazir."],
  ["🫂", "Kepada teman, kita harus…", ["Pelit", "Baik dan saling menolong", "Jahil terus", "Sombong"], 1, "Anak muslim saling menolong dan berbuat baik kepada teman."],
  ["👩‍🏫", "Saat guru menjelaskan pelajaran, kita harus…", ["Mengobrol", "Tidur", "Mendengarkan dengan tenang", "Bermain"], 2, "Mendengarkan guru dengan tenang membuat ilmu mudah masuk."],
]);

const doa = build("doa", [
  ["✨", "\"Bismillahirrahmanirrahim\" dibaca ketika…", ["Memulai kegiatan baik", "Selesai makan", "Mau marah", "Mau tidur siang saja"], 0, "Bismillah dibaca setiap memulai kegiatan yang baik."],
  ["🍽️", "Setelah selesai makan, kita mengucapkan…", ["Bismillah", "Alhamdulillah", "Insya Allah", "Astaghfirullah"], 1, "Alhamdulillah adalah ucapan syukur setelah makan."],
  ["🛏️", "Doa sebelum tidur diawali dengan…", ["Bismika Allahumma", "Rabbi zidni", "Allahumma barik", "Qul huwallahu"], 0, "Doa tidur: Bismika Allahumma ahyaa wa amuut."],
  ["🌅", "Setelah bangun tidur, kita membaca…", ["Doa makan", "Doa bangun tidur", "Doa naik kendaraan", "Doa hujan"], 1, "Bangun tidur kita bersyukur dengan doa bangun tidur: Alhamdulillahilladzi ahyana…"],
  ["📚", "\"Rabbi zidni 'ilma\" artinya…", ["Ya Allah, tambahkanlah ilmuku", "Ya Allah, berikan aku makanan", "Ya Allah, ampunilah aku", "Ya Allah, lindungilah aku"], 0, "Rabbi zidni 'ilma adalah doa memohon tambahan ilmu."],
  ["👨‍👩‍👧", "\"Rabbighfirli waliwalidayya…\" adalah doa untuk…", ["Teman", "Guru", "Kedua orang tua", "Kucing"], 2, "Itu doa memohon ampunan untuk kita dan kedua orang tua."],
  ["🚽", "Sebelum masuk kamar mandi, kita membaca doa memohon perlindungan kepada…", ["Teman", "Allah", "Orang tua", "Guru"], 1, "Kita berdoa memohon perlindungan Allah sebelum masuk kamar mandi."],
  ["🏠", "Doa keluar rumah adalah…", ["Bismillahi tawakkaltu 'alallah", "Alhamdulillahi rabbil 'alamin", "Allahumma shayyiban nafi'a", "Subhanallah walhamdulillah"], 0, "Keluar rumah membaca: Bismillahi tawakkaltu 'alallah — aku berserah kepada Allah."],
  ["🚗", "Doa naik kendaraan diawali dengan…", ["Subhanalladzi sakhkhara lana hadza", "Rabbi zidni 'ilma", "Bismika Allahumma", "Allahummaftahli"], 0, "Doa naik kendaraan: Subhanalladzi sakhkhara lana hadza…"],
  ["🌧️", "Saat hujan turun, kita berdoa \"Allahumma shayyiban nafi'a\" yang artinya memohon hujan yang…", ["Deras sekali", "Bermanfaat", "Cepat berhenti", "Berwarna-warni"], 1, "Kita memohon agar hujan membawa manfaat dan berkah."],
  ["🕌", "Doa masuk masjid memohon dibukakan pintu…", ["Rezeki", "Rahmat", "Rumah", "Surga saja"], 1, "Allahummaftahli abwaba rahmatik — bukakanlah pintu rahmat-Mu."],
  ["🙏", "\"Alhamdulillah\" artinya…", ["Allah Maha Besar", "Segala puji bagi Allah", "Dengan nama Allah", "Maha Suci Allah"], 1, "Alhamdulillah artinya segala puji bagi Allah."],
  ["💚", "\"Bismillah\" artinya…", ["Dengan nama Allah", "Terima kasih Allah", "Allah Maha Esa", "Aku bersyukur"], 0, "Bismillah artinya dengan menyebut nama Allah."],
  ["🌸", "Melihat sesuatu yang indah, kita mengucapkan…", ["Astaghfirullah", "Masya Allah", "Yarhamukallah", "Wa'alaikumussalam"], 1, "Masya Allah diucapkan saat kagum melihat keindahan ciptaan Allah."],
  ["🤙", "Saat berjanji, kita mengucapkan…", ["Insya Allah", "Alhamdulillah", "Astaghfirullah", "Subhanallah"], 0, "Insya Allah artinya jika Allah menghendaki."],
  ["😢", "Mendengar kabar duka, kita mengucapkan…", ["Alhamdulillah", "Allahu Akbar", "Innalillahi wa inna ilaihi raji'un", "Masya Allah"], 2, "Innalillahi artinya semua milik Allah dan akan kembali kepada-Nya."],
  ["🌍", "\"Rabbana atina fiddunya hasanah…\" adalah doa memohon kebaikan di…", ["Sekolah saja", "Rumah saja", "Dunia dan akhirat", "Pasar"], 2, "Doa sapu jagat memohon kebaikan dunia dan akhirat."],
  ["💧", "Sebelum berwudhu, kita membaca…", ["Bismillah", "Salam", "Takbir", "Tasyahud"], 0, "Wudhu diawali dengan membaca Bismillah."],
  ["🎉", "\"Allahu Akbar\" artinya…", ["Allah Maha Besar", "Allah Maha Pengasih", "Segala puji bagi Allah", "Maha Suci Allah"], 0, "Allahu Akbar artinya Allah Maha Besar."],
  ["🪞", "Doa bercermin berisi pujian kepada Allah yang telah…", ["Memberi makanan", "Membaguskan rupa kita", "Menurunkan hujan", "Menciptakan malam"], 1, "Saat bercermin kita bersyukur karena Allah membaguskan rupa kita."],
]);

// ─────────────────────────── World 2 · Masjid ────────────────────────────

const wudhu = build("wudhu", [
  ["🕌", "Wudhu dilakukan sebelum…", ["Makan", "Tidur siang", "Shalat", "Bermain"], 2, "Wudhu menyucikan kita sebelum menghadap Allah dalam shalat."],
  ["💧", "Wudhu menggunakan air yang…", ["Kotor", "Suci dan bersih", "Panas mendidih", "Berwarna"], 1, "Air wudhu harus suci dan bersih, seperti air sumur atau air hujan."],
  ["💭", "Niat wudhu dilakukan di…", ["Dalam hati", "Kertas", "Papan tulis", "HP"], 0, "Niat cukup di dalam hati saat mulai berwudhu."],
  ["🧼", "Sebelum wudhu, kita membaca…", ["Bismillah", "Salam", "Tasyahud", "Takbir"], 0, "Awali wudhu dengan membaca Bismillah."],
  ["😊", "Membasuh wajah saat wudhu sebanyak…", ["1 kali", "2 kali", "3 kali", "10 kali"], 2, "Sunnahnya membasuh wajah tiga kali."],
  ["💪", "Setelah membasuh wajah, kita membasuh…", ["Kaki", "Kedua tangan sampai siku", "Rambut saja", "Punggung"], 1, "Urutannya: wajah dulu, lalu kedua tangan sampai siku."],
  ["🦶", "Membasuh kaki saat wudhu sampai…", ["Lutut", "Paha", "Mata kaki", "Jari saja"], 2, "Kaki dibasuh sampai kedua mata kaki."],
  ["👃", "Istinsyaq adalah memasukkan air ke…", ["Mulut", "Telinga", "Hidung", "Mata"], 2, "Istinsyaq artinya menghirup air ke hidung lalu mengeluarkannya."],
  ["👄", "Berkumur-kumur saat wudhu membersihkan…", ["Mulut", "Tangan", "Kaki", "Kepala"], 0, "Berkumur membersihkan mulut kita."],
  ["📋", "Urutan wudhu harus dilakukan secara…", ["Acak", "Tertib (berurutan)", "Terbalik", "Cepat-cepat"], 1, "Wudhu harus tertib, sesuai urutannya."],
  ["💨", "Wudhu menjadi batal jika kita…", ["Tersenyum", "Buang angin", "Berkedip", "Berjalan"], 1, "Buang angin membatalkan wudhu, jadi harus wudhu lagi."],
  ["😴", "Tidur nyenyak membuat wudhu kita…", ["Tetap sah", "Batal", "Bertambah", "Lebih bagus"], 1, "Tidur nyenyak membatalkan wudhu."],
  ["🤲", "Setelah selesai wudhu, kita membaca…", ["Doa setelah wudhu (syahadat)", "Doa makan", "Doa tidur", "Doa hujan"], 0, "Setelah wudhu kita membaca syahadat dan doa setelah wudhu."],
  ["✨", "Wudhu menghilangkan hadas…", ["Besar", "Kecil", "Sedang", "Semua penyakit"], 1, "Wudhu menyucikan kita dari hadas kecil."],
  ["🏜️", "Jika tidak ada air, kita boleh bersuci dengan…", ["Tayamum", "Tidur", "Mandi hujan", "Menunggu saja"], 0, "Tayamum adalah pengganti wudhu saat tidak ada air."],
  ["🪨", "Tayamum menggunakan…", ["Air es", "Debu yang suci", "Pasir pantai basah", "Daun"], 1, "Tayamum memakai debu yang suci dan bersih."],
  ["🖐️", "Mengusap kepala saat wudhu dilakukan dengan…", ["Kaki", "Tangan yang basah", "Handuk", "Topi"], 1, "Kepala diusap dengan tangan yang dibasahi air."],
  ["🌊", "Contoh air yang boleh dipakai wudhu adalah…", ["Air teh", "Air sirup", "Air sumur", "Air susu"], 2, "Air sumur, air hujan, dan air sungai yang bersih boleh untuk wudhu."],
  ["🔢", "Rukun wudhu ada…", ["2", "4", "6", "10"], 2, "Rukun wudhu ada 6: niat, wajah, tangan, kepala, kaki, dan tertib."],
  ["😇", "Setelah berwudhu, badan kita menjadi…", ["Lelah", "Suci dan segar", "Kotor", "Mengantuk"], 1, "Wudhu membuat kita suci, segar, dan siap shalat."],
]);

const shalat = build("shalat", [
  ["🕐", "Shalat wajib dalam sehari semalam ada…", ["3 waktu", "4 waktu", "5 waktu", "7 waktu"], 2, "Shalat wajib ada 5: Subuh, Dzuhur, Ashar, Maghrib, Isya."],
  ["🌅", "Shalat Subuh berjumlah…", ["2 rakaat", "3 rakaat", "4 rakaat", "5 rakaat"], 0, "Shalat Subuh 2 rakaat, dikerjakan sebelum matahari terbit."],
  ["🌇", "Shalat Maghrib berjumlah…", ["2 rakaat", "3 rakaat", "4 rakaat", "6 rakaat"], 1, "Shalat Maghrib 3 rakaat, dikerjakan setelah matahari terbenam."],
  ["☀️", "Shalat Dzuhur berjumlah…", ["2 rakaat", "3 rakaat", "4 rakaat", "5 rakaat"], 2, "Shalat Dzuhur 4 rakaat, dikerjakan siang hari."],
  ["🕋", "Saat shalat, kita menghadap ke…", ["Utara", "Kiblat (Ka'bah)", "Matahari", "Jalan raya"], 1, "Semua muslim shalat menghadap kiblat, yaitu Ka'bah di Makkah."],
  ["🙌", "Gerakan pertama dalam shalat adalah…", ["Ruku'", "Sujud", "Takbiratul ihram", "Salam"], 2, "Shalat dimulai dengan takbiratul ihram sambil mengucap Allahu Akbar."],
  ["📣", "\"Allahu Akbar\" dalam shalat diucapkan saat…", ["Takbir", "Salam", "Duduk saja", "Batuk"], 0, "Setiap takbir kita mengucapkan Allahu Akbar."],
  ["📖", "Surat yang wajib dibaca di setiap rakaat adalah…", ["Al-Ikhlas", "Al-Fatihah", "An-Nas", "Al-Falaq"], 1, "Al-Fatihah wajib dibaca di setiap rakaat shalat."],
  ["🙇", "Membungkukkan badan dalam shalat disebut…", ["Sujud", "Ruku'", "Salam", "Duduk"], 1, "Ruku' adalah membungkuk sambil membaca Subhana rabbiyal 'azhim."],
  ["🧎", "Menempelkan dahi ke lantai dalam shalat disebut…", ["Ruku'", "Takbir", "Sujud", "Tasyahud"], 2, "Sujud adalah menempelkan dahi ke lantai, posisi paling dekat dengan Allah."],
  ["👋", "Shalat diakhiri dengan…", ["Takbir", "Tepuk tangan", "Salam", "Berdiri"], 2, "Shalat ditutup dengan salam ke kanan lalu ke kiri."],
  ["💧", "Sebelum shalat, kita harus…", ["Makan", "Berwudhu", "Tidur", "Mandi bola"], 1, "Kita wajib suci dari hadas, jadi berwudhu dulu."],
  ["📢", "Adzan adalah panggilan untuk…", ["Makan", "Bermain", "Shalat", "Belanja"], 2, "Adzan memanggil umat Islam untuk shalat berjamaah."],
  ["🎤", "Orang yang mengumandangkan adzan disebut…", ["Imam", "Muadzin", "Makmum", "Ustadz"], 1, "Muadzin adalah orang yang mengumandangkan adzan."],
  ["🧑‍🤝‍🧑", "Shalat berjamaah dipimpin oleh…", ["Makmum", "Muadzin", "Imam", "Satpam"], 2, "Imam berdiri di depan memimpin shalat berjamaah."],
  ["🌙", "Shalat Isya dikerjakan pada waktu…", ["Pagi", "Siang", "Sore", "Malam"], 3, "Shalat Isya dikerjakan pada malam hari, 4 rakaat."],
  ["🪑", "Di akhir shalat, sambil duduk kita membaca…", ["Tasyahud (tahiyat)", "Doa makan", "Adzan", "Iqamah"], 0, "Duduk tasyahud akhir membaca bacaan tahiyat sebelum salam."],
  ["🧹", "Tempat untuk shalat harus…", ["Ramai", "Suci dan bersih", "Gelap", "Basah"], 1, "Tempat shalat harus suci dan bersih, boleh memakai sajadah."],
  ["🕌", "Shalat Jumat dikerjakan di…", ["Rumah", "Pasar", "Masjid", "Sekolah"], 2, "Shalat Jumat dikerjakan berjamaah di masjid."],
  ["↪️", "Saat salam, kita menoleh ke…", ["Atas lalu bawah", "Kanan lalu kiri", "Depan saja", "Belakang"], 1, "Salam diucapkan sambil menoleh ke kanan, lalu ke kiri."],
]);

// ────────────────────────── World 3 · Madrasah ───────────────────────────

const hijaiyah = build("hijaiyah", [
  ["🔤", "Huruf hijaiyah yang pertama adalah…", ["Ba", "Alif", "Ta", "Jim"], 1, "Alif (ا) adalah huruf hijaiyah yang pertama."],
  ["✏️", "Huruf ب dibaca…", ["Ta", "Ba", "Tsa", "Nun"], 1, "ب dibaca Ba, titiknya satu di bawah."],
  ["📝", "Huruf ت dibaca…", ["Ba", "Tsa", "Ta", "Ya"], 2, "ت dibaca Ta, titiknya dua di atas."],
  ["🔎", "Huruf yang dibaca \"Mim\" adalah…", ["م", "ن", "و", "ه"], 0, "Mim ditulis م."],
  ["✨", "Huruf ج dibaca…", ["Ha", "Kha", "Jim", "Dal"], 2, "ج dibaca Jim, titiknya satu di tengah bawah."],
  ["🅰️", "Harakat fathah membuat huruf berbunyi…", ["\"a\"", "\"i\"", "\"u\"", "mati"], 0, "Fathah ( ﹷ ) di atas huruf berbunyi \"a\"."],
  ["🇮", "Harakat kasrah membuat huruf berbunyi…", ["\"a\"", "\"i\"", "\"u\"", "\"o\""], 1, "Kasrah ( ﹻ ) di bawah huruf berbunyi \"i\"."],
  ["🇺", "Harakat dhommah membuat huruf berbunyi…", ["\"a\"", "\"i\"", "\"u\"", "\"e\""], 2, "Dhommah ( ﹹ ) di atas huruf berbunyi \"u\"."],
  ["🗣️", "بَ dibaca…", ["Bi", "Bu", "Ba", "Ab"], 2, "Ba dengan fathah dibaca \"Ba\"."],
  ["↔️", "Huruf hijaiyah ditulis dan dibaca dari arah…", ["Kiri ke kanan", "Kanan ke kiri", "Atas ke bawah", "Bawah ke atas"], 1, "Tulisan Arab dibaca dari kanan ke kiri."],
  ["🌊", "Huruf س dibaca…", ["Syin", "Shad", "Sin", "Za"], 2, "س dibaca Sin, tanpa titik."],
  ["☀️", "Huruf ن dibaca…", ["Nun", "Mim", "Ta", "Ba"], 0, "ن dibaca Nun, titiknya satu di atas."],
  ["🔚", "Huruf hijaiyah yang terakhir adalah…", ["Alif", "Ya", "Mim", "Lam"], 1, "Ya (ي) adalah huruf hijaiyah yang terakhir."],
  ["🔑", "Huruf ك dibaca…", ["Kaf", "Qaf", "Lam", "Fa"], 0, "ك dibaca Kaf."],
  ["🌙", "Huruf ل dibaca…", ["Ra", "Lam", "Nun", "Wau"], 1, "ل dibaca Lam."],
  ["🚪", "Huruf د dibaca…", ["Dzal", "Ra", "Dal", "Zai"], 2, "د dibaca Dal, tanpa titik."],
  ["🌟", "Huruf ر dibaca…", ["Ra", "Zai", "Dal", "Wau"], 0, "ر dibaca Ra."],
  ["😶", "Tanda sukun membuat huruf dibaca…", ["Panjang", "Mati", "Dobel", "Keras"], 1, "Sukun ( ْ ) membuat huruf berbunyi mati, contohnya \"ab\"."],
  ["💬", "بِ dibaca…", ["Ba", "Bu", "Bi", "Ib"], 2, "Ba dengan kasrah dibaca \"Bi\"."],
  ["🎵", "Huruf ش dibaca…", ["Sin", "Syin", "Shad", "Tsa"], 1, "ش dibaca Syin, titiknya tiga di atas."],
]);

const quran = build("quran", [
  ["📖", "Kitab suci umat Islam adalah…", ["Al-Qur'an", "Kamus", "Ensiklopedia", "Majalah"], 0, "Al-Qur'an adalah kitab suci umat Islam, petunjuk hidup kita."],
  ["🕌", "Al-Qur'an diturunkan kepada Nabi…", ["Musa", "Isa", "Muhammad ﷺ", "Ibrahim"], 2, "Al-Qur'an diturunkan kepada Nabi Muhammad ﷺ."],
  ["1️⃣", "Surat pertama dalam Al-Qur'an adalah…", ["An-Nas", "Al-Ikhlas", "Al-Fatihah", "Al-Baqarah"], 2, "Al-Fatihah artinya pembukaan, surat pertama Al-Qur'an."],
  ["🔢", "Jumlah surat dalam Al-Qur'an ada…", ["100", "114", "120", "99"], 1, "Al-Qur'an berisi 114 surat."],
  ["7️⃣", "Surat Al-Fatihah terdiri dari…", ["5 ayat", "6 ayat", "7 ayat", "10 ayat"], 2, "Al-Fatihah memiliki 7 ayat."],
  ["🤏", "Surat terpendek dalam Al-Qur'an adalah…", ["Al-Kautsar", "Al-Ikhlas", "An-Nas", "Al-Fatihah"], 0, "Al-Kautsar hanya 3 ayat, surat terpendek."],
  ["👼", "Al-Qur'an disampaikan melalui malaikat…", ["Mikail", "Israfil", "Jibril", "Munkar"], 2, "Malaikat Jibril menyampaikan wahyu Al-Qur'an."],
  ["🙏", "Sebelum membaca Al-Qur'an, kita membaca…", ["Ta'awudz dan basmalah", "Salam", "Adzan", "Tasyahud"], 0, "Awali dengan A'udzubillah lalu Bismillah."],
  ["💚", "\"Qul huwallahu ahad\" adalah awal surat…", ["Al-Falaq", "Al-Ikhlas", "An-Nas", "Al-Lahab"], 1, "Qul huwallahu ahad adalah surat Al-Ikhlas."],
  ["☝️", "Surat Al-Ikhlas menjelaskan tentang…", ["Keesaan Allah", "Cara makan", "Hewan", "Cuaca"], 0, "Al-Ikhlas mengajarkan bahwa Allah itu Maha Esa."],
  ["⛰️", "Wahyu pertama turun di…", ["Gua Hira", "Pasar", "Masjid Nabawi", "Madinah"], 0, "Nabi Muhammad menerima wahyu pertama di Gua Hira."],
  ["🌙", "Al-Qur'an diturunkan pada bulan…", ["Syawal", "Ramadhan", "Muharram", "Rajab"], 1, "Al-Qur'an turun di bulan Ramadhan yang penuh berkah."],
  ["🌌", "Malam turunnya Al-Qur'an disebut…", ["Malam Jumat", "Lailatul Qadar", "Malam Takbir", "Malam Tahun Baru"], 1, "Lailatul Qadar lebih baik dari seribu bulan."],
  ["🔚", "Surat terakhir (ke-114) dalam Al-Qur'an adalah…", ["Al-Falaq", "Al-Ikhlas", "An-Nas", "Al-Fatihah"], 2, "An-Nas adalah surat penutup Al-Qur'an."],
  ["💧", "Sebelum menyentuh dan membaca Al-Qur'an, sebaiknya kita…", ["Berwudhu", "Makan", "Tidur", "Berlari"], 0, "Kita berwudhu dulu agar suci saat membaca Al-Qur'an."],
  ["🗣️", "Al-Qur'an diturunkan dalam bahasa…", ["Indonesia", "Inggris", "Arab", "Melayu"], 2, "Al-Qur'an berbahasa Arab."],
  ["🧠", "Orang yang hafal seluruh Al-Qur'an disebut…", ["Hafiz", "Imam", "Muadzin", "Musafir"], 0, "Hafiz adalah penghafal Al-Qur'an. Keren, ya!"],
  ["📚", "Al-Qur'an terdiri dari…", ["10 juz", "20 juz", "30 juz", "40 juz"], 2, "Al-Qur'an terbagi menjadi 30 juz."],
  ["🌄", "Surat Al-Falaq artinya…", ["Waktu subuh (fajar)", "Manusia", "Pertolongan", "Gajah"], 0, "Al-Falaq artinya waktu subuh."],
  ["🎁", "Membaca Al-Qur'an akan mendapatkan…", ["Pahala", "Uang", "Mainan", "Hukuman"], 0, "Setiap huruf Al-Qur'an yang dibaca berbuah pahala."],
]);

export const QUESTION_BANK: QuestionDef[] = [
  ...adab,
  ...doa,
  ...wudhu,
  ...shalat,
  ...hijaiyah,
  ...quran,
];

export function questionsForTopic(topicId: TopicId): QuestionDef[] {
  return QUESTION_BANK.filter((q) => q.topicId === topicId);
}
