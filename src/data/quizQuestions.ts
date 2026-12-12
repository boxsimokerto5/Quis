import { QuizCategory, QuizQuestion } from '../types/game';
import {
  buildShuffledQuestion,
  generateGeneralQuestion,
  generateLogicQuestion,
  generateNusantaraQuestion,
  generateScienceQuestion,
  generateWorldQuestion,
} from './quizGenerator';

export const QUIZ_CATEGORIES: QuizCategory[] = [
  'Semua',
  'Pengetahuan Umum',
  'Sains & Teknologi',
  'Nusantara & Sejarah',
  'Logika & Angka',
  'Dunia & Budaya',
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  // Pengetahuan Umum
  {
    id: 'pu-1',
    category: 'Pengetahuan Umum',
    question: 'Planet manakah yang dikenal sebagai "Planet Merah" di Tata Surya kita?',
    options: ['Venus', 'Mars', 'Yupiter', 'Saturnus'],
    correctIndex: 1,
    explanation: 'Mars tampak kemerahan karena kandungan oksida besi (karat) yang tinggi di permukaannya.',
  },
  {
    id: 'pu-2',
    category: 'Pengetahuan Umum',
    question: 'Logam apakah yang berbentuk cair pada suhu ruang normal?',
    options: ['Timah', 'Galium', 'Raksa (Merkuri)', 'Natrium'],
    correctIndex: 2,
    explanation: 'Raksa (Hg) memiliki titik lebur sekitar -38,8°C sehingga tetap cair pada suhu ruang.',
  },
  {
    id: 'pu-3',
    category: 'Pengetahuan Umum',
    question: 'Samudra terbesar dan terdalam di permukaan Bumi adalah...',
    options: ['Samudra Atlantik', 'Samudra Hindia', 'Samudra Pasifik', 'Samudra Arktik'],
    correctIndex: 2,
    explanation: 'Samudra Pasifik mencakup hampir sepertiga luas permukaan Bumi dan memiliki Palung Mariana.',
  },
  {
    id: 'pu-4',
    category: 'Pengetahuan Umum',
    question: 'Alat musik tradisional Angklung berasal dari daerah mana di Indonesia?',
    options: ['Jawa Tengah', 'Jawa Barat', 'Sumatera Barat', 'Bali'],
    correctIndex: 1,
    explanation: 'Angklung adalah alat musik bambu khas masyarakat Sunda di Jawa Barat dan diakui UNESCO.',
  },
  {
    id: 'pu-5',
    category: 'Pengetahuan Umum',
    question: 'Berapa jumlah warna dasar dalam pelangi klasik (Mejikuhibiniu)?',
    options: ['5 warna', '6 warna', '7 warna', '8 warna'],
    correctIndex: 2,
    explanation: 'Spektrum pelangi terdiri dari Merah, Jingga, Kuning, Hijau, Biru, Nila, dan Ungu.',
  },
  {
    id: 'pu-6',
    category: 'Pengetahuan Umum',
    question: 'Hewan mamalia darat tercepat di dunia adalah...',
    options: ['Singa', 'Cheetah', 'Kijang Thomson', 'Serigala Abu-abu'],
    correctIndex: 1,
    explanation: 'Cheetah mampu berlari hingga kecepatan sekitar 110–120 km/jam dalam jarak pendek.',
  },
  {
    id: 'pu-7',
    category: 'Pengetahuan Umum',
    question: 'Vitamin utama yang dihasilkan tubuh saat kulit terkena sinar matahari pagi adalah...',
    options: ['Vitamin A', 'Vitamin C', 'Vitamin D', 'Vitamin K'],
    correctIndex: 2,
    explanation: 'Sinar UVB membantu mengubah kolesterol di kulit menjadi Vitamin D untuk kesehatan tulang.',
  },
  {
    id: 'pu-8',
    category: 'Pengetahuan Umum',
    question: 'Mata uang resmi negara Jepang adalah...',
    options: ['Won', 'Yuan', 'Yen', 'Baht'],
    correctIndex: 2,
    explanation: 'Yen (JPY) adalah mata uang resmi Jepang sejak tahun 1871.',
  },

  // Sains & Teknologi
  {
    id: 'st-1',
    category: 'Sains & Teknologi',
    question: 'Unsur kimia dengan simbol "Au" pada tabel periodik adalah...',
    options: ['Perak', 'Aluminium', 'Emas', 'Argon'],
    correctIndex: 2,
    explanation: 'Au berasal dari kata Latin "Aurum" yang berarti emas.',
  },
  {
    id: 'st-2',
    category: 'Sains & Teknologi',
    question: 'Siapakah ilmuwan yang merumuskan Hukum Gravitasi Universal dan tiga Hukum Gerak?',
    options: ['Albert Einstein', 'Isaac Newton', 'Nikola Tesla', 'Galileo Galilei'],
    correctIndex: 1,
    explanation: 'Sir Isaac Newton menerbitkan hukum gerak dan gravitasi dalam buku Principia (1687).',
  },
  {
    id: 'st-3',
    category: 'Sains & Teknologi',
    question: 'Dalam komputasi, 1 Byte terdiri dari berapa Bit?',
    options: ['4 Bit', '8 Bit', '16 Bit', '32 Bit'],
    correctIndex: 1,
    explanation: 'Satu Byte standar selalu terdiri atas 8 Bit data biner.',
  },
  {
    id: 'st-4',
    category: 'Sains & Teknologi',
    question: 'Gas apa yang paling banyak menyusun atmosfer Bumi (sekitar 78%)?',
    options: ['Oksigen', 'Karbon Dioksida', 'Nitrogen', 'Argon'],
    correctIndex: 2,
    explanation: 'Atmosfer Bumi terdiri atas ~78% Nitrogen, ~21% Oksigen, dan ~1% gas lainnya.',
  },
  {
    id: 'st-5',
    category: 'Sains & Teknologi',
    question: 'Organel sel yang dijuluki "pembangkit tenaga sel" (powerhouse of the cell) adalah...',
    options: ['Ribosom', 'Mitokondria', 'Lisosom', 'Nukleus'],
    correctIndex: 1,
    explanation: 'Mitokondria menghasilkan energi kimia ATP melalui proses respirasi seluler.',
  },
  {
    id: 'st-6',
    category: 'Sains & Teknologi',
    question: 'Kecepatan rambat cahaya di ruang hampa adalah sekitar...',
    options: ['300.000 km/detik', '150.000 km/detik', '30.000 km/detik', '1.080 km/jam'],
    correctIndex: 0,
    explanation: 'Kecepatan cahaya di vakum tepat 299.792.458 meter per detik atau ~300.000 km/s.',
  },
  {
    id: 'st-7',
    category: 'Sains & Teknologi',
    question: 'Protokol utama yang digunakan untuk mengamankan pertukaran data di web modern adalah...',
    options: ['FTP', 'HTTP', 'HTTPS', 'SMTP'],
    correctIndex: 2,
    explanation: 'HTTPS mengenkripsi lalu lintas web menggunakan TLS/SSL agar aman dari penyadapan.',
  },
  {
    id: 'st-8',
    category: 'Sains & Teknologi',
    question: 'Satuan SI untuk mengukur gaya fisika adalah...',
    options: ['Joule', 'Watt', 'Newton', 'Pascal'],
    correctIndex: 2,
    explanation: 'Gaya diukur dalam satuan Newton (N), setara dengan kg·m/s².',
  },
  {
    id: 'st-9',
    category: 'Sains & Teknologi',
    question: 'Perubahan wujud benda langsung dari padat menjadi gas disebut...',
    options: ['Mengembun', 'Menyublim', 'Mengkristal', 'Menguap'],
    correctIndex: 1,
    explanation: 'Contoh menyublim adalah kapur barus atau es kering (dry ice) yang berubah menjadi gas.',
  },

  // Nusantara & Sejarah
  {
    id: 'ns-1',
    category: 'Nusantara & Sejarah',
    question: 'Siapakah tokoh proklamator kemerdekaan Indonesia bersama Ir. Soekarno?',
    options: ['Sutan Sjahrir', 'Mohammad Hatta', 'Ki Hajar Dewantara', 'Tan Malaka'],
    correctIndex: 1,
    explanation: 'Ir. Soekarno dan Drs. Mohammad Hatta menandatangani teks Proklamasi pada 17 Agustus 1945.',
  },
  {
    id: 'ns-2',
    category: 'Nusantara & Sejarah',
    question: 'Kerajaan maritim bercorak Buddha terbesar di Nusantara yang berpusat di Sumatera adalah...',
    options: ['Majapahit', 'Sriwijaya', 'Singhasari', 'Kutai'],
    correctIndex: 1,
    explanation: 'Kerajaan Sriwijaya berjaya dari abad ke-7 hingga ke-13 Masehi menguasai jalur Selat Malaka.',
  },
  {
    id: 'ns-3',
    category: 'Nusantara & Sejarah',
    question: 'Sumpah Palapa untuk menyatukan Nusantara diucapkan oleh Mahapatih...',
    options: ['Gajah Mada', 'Ken Arok', 'Raden Wijaya', 'Hayam Wuruk'],
    correctIndex: 0,
    explanation: 'Mahapatih Gajah Mada dari Kerajaan Majapahit mengucapkan Sumpah Palapa pada tahun 1336.',
  },
  {
    id: 'ns-4',
    category: 'Nusantara & Sejarah',
    question: 'Danau vulkanik terbesar di Indonesia dan dunia yang terletak di Sumatera Utara adalah...',
    options: ['Danau Singkarak', 'Danau Ranau', 'Danau Toba', 'Danau Poso'],
    correctIndex: 2,
    explanation: 'Danau Toba terbentuk akibat letusan supervulkan sekitar 74.000 tahun lalu.',
  },
  {
    id: 'ns-5',
    category: 'Nusantara & Sejarah',
    question: 'Tanggal 28 Oktober diperingati di Indonesia sebagai Hari...',
    options: ['Kebangkitan Nasional', 'Sumpah Pemuda', 'Pahlawan', 'Pendidikan Nasional'],
    correctIndex: 1,
    explanation: 'Kongres Pemuda II menghasilkan ikrar Sumpah Pemuda pada 28 Oktober 1928.',
  },
  {
    id: 'ns-6',
    category: 'Nusantara & Sejarah',
    question: 'Candi Borobudur yang merupakan monumen Buddha terbesar di dunia berada di provinsi...',
    options: ['DI Yogyakarta', 'Jawa Timur', 'Jawa Tengah', 'Jawa Barat'],
    correctIndex: 2,
    explanation: 'Candi Borobudur terletak di Kabupaten Magelang, Provinsi Jawa Tengah.',
  },
  {
    id: 'ns-7',
    category: 'Nusantara & Sejarah',
    question: 'Semboyan "Tut Wuri Handayani" dicetuskan oleh tokoh pendidikan Indonesia yaitu...',
    options: ['R.A. Kartini', 'Ki Hajar Dewantara', 'H.O.S. Tjokroaminoto', 'Mohammad Yamin'],
    correctIndex: 1,
    explanation: 'Ki Hajar Dewantara mendirikan Taman Siswa dan merumuskan trilogi kepemimpinan pendidikan.',
  },
  {
    id: 'ns-8',
    category: 'Nusantara & Sejarah',
    question: 'Pulau terbesar yang seluruh wilayahnya berada di dalam teritorial Indonesia adalah...',
    options: ['Kalimantan', 'Sumatera', 'Papua', 'Sulawesi'],
    correctIndex: 1,
    explanation: 'Sumatera (~473.000 km²) sepenuhnya milik Indonesia, sedangkan Kalimantan & Papua terbagi dengan negara lain.',
  },

  // Logika & Angka
  {
    id: 'la-1',
    category: 'Logika & Angka',
    question: 'Berapakah hasil dari 15 × 12 − 30?',
    options: ['120', '150', '160', '180'],
    correctIndex: 1,
    explanation: 'Perkalian dikerjakan dahulu: 15 × 12 = 180, lalu 180 − 30 = 150.',
  },
  {
    id: 'la-2',
    category: 'Logika & Angka',
    question: 'Lanjutkan deret angka berikut: 2, 6, 12, 20, 30, ...',
    options: ['38', '40', '42', '44'],
    correctIndex: 2,
    explanation: 'Selisih antar angka bertambah +2 setiap langkah (+4, +6, +8, +10, +12), jadi 30 + 12 = 42.',
  },
  {
    id: 'la-3',
    category: 'Logika & Angka',
    question: 'Jika 3 buah apel berharga Rp 18.000, berapakah harga 7 buah apel yang sama?',
    options: ['Rp 36.000', 'Rp 40.000', 'Rp 42.000', 'Rp 48.000'],
    correctIndex: 2,
    explanation: 'Harga 1 apel = Rp 6.000, sehingga 7 × Rp 6.000 = Rp 42.000.',
  },
  {
    id: 'la-4',
    category: 'Logika & Angka',
    question: 'Berapakah jumlah sudut dalam dari sebuah bangun segitiga?',
    options: ['90°', '180°', '270°', '360°'],
    correctIndex: 1,
    explanation: 'Dalam geometri Euclidean, jumlah ketiga sudut segitiga selalu tepat 180°.',
  },
  {
    id: 'la-5',
    category: 'Logika & Angka',
    question: 'Bilangan prima terkecil yang lebih besar dari 20 adalah...',
    options: ['21', '22', '23', '25'],
    correctIndex: 2,
    explanation: '21 habis dibagi 3 dan 7, sedangkan 23 hanya habis dibagi 1 dan 23.',
  },
  {
    id: 'la-6',
    category: 'Logika & Angka',
    question: 'Sebuah toko memberi diskon 25% untuk jaket seharga Rp 400.000. Berapa harga akhirnya?',
    options: ['Rp 275.000', 'Rp 300.000', 'Rp 325.000', 'Rp 350.000'],
    correctIndex: 1,
    explanation: 'Diskon 25% dari 400.000 adalah 100.000, sehingga harga akhirnya Rp 300.000.',
  },
  {
    id: 'la-7',
    category: 'Logika & Angka',
    question: 'Akar kuadrat dari 196 adalah...',
    options: ['12', '13', '14', '16'],
    correctIndex: 2,
    explanation: '14 × 14 = 196.',
  },
  {
    id: 'la-8',
    category: 'Logika & Angka',
    question: 'Jika sebuah kereta melaju dengan kecepatan tetap 80 km/jam, berapa jarak tempuhnya dalam 2,5 jam?',
    options: ['160 km', '180 km', '200 km', '220 km'],
    correctIndex: 2,
    explanation: 'Jarak = Kecepatan × Waktu = 80 × 2,5 = 200 km.',
  },

  // Dunia & Budaya
  {
    id: 'db-1',
    category: 'Dunia & Budaya',
    question: 'Negara manakah yang dijuluki "Negeri Matahari Terbit"?',
    options: ['Korea Selatan', 'Jepang', 'Thailand', 'Tiongkok'],
    correctIndex: 1,
    explanation: 'Dalam bahasa Jepang, Nihon/Nippon berarti asal matahari (Matahari Terbit).',
  },
  {
    id: 'db-2',
    category: 'Dunia & Budaya',
    question: 'Sungai terpanjang di benua Afrika (dan salah satu terpanjang di dunia) adalah...',
    options: ['Sungai Kongo', 'Sungai Nil', 'Sungai Zambezi', 'Sungai Niger'],
    correctIndex: 1,
    explanation: 'Sungai Nil membentang sekitar 6.650 km melintasi sebelas negara di Afrika.',
  },
  {
    id: 'db-3',
    category: 'Dunia & Budaya',
    question: 'Ibu kota negara Australia adalah...',
    options: ['Sydney', 'Melbourne', 'Canberra', 'Perth'],
    correctIndex: 2,
    explanation: 'Canberra dipilih sebagai ibu kota kompromi antara Sydney dan Melbourne pada tahun 1908.',
  },
  {
    id: 'db-4',
    category: 'Dunia & Budaya',
    question: 'Pelukis terkenal di balik mahakarya "Mona Lisa" adalah...',
    options: ['Michelangelo', 'Vincent van Gogh', 'Leonardo da Vinci', 'Pablo Picasso'],
    correctIndex: 2,
    explanation: 'Leonardo da Vinci melukis Mona Lisa pada awal abad ke-16, kini dipajang di Museum Louvre.',
  },
  {
    id: 'db-5',
    category: 'Dunia & Budaya',
    question: 'Menara Eiffel di Paris dibangun untuk memperingati Pameran Dunia tahun...',
    options: ['1869', '1889', '1909', '1929'],
    correctIndex: 1,
    explanation: 'Menara Eiffel selesai dibangun pada tahun 1889 untuk Exposition Universelle di Paris.',
  },
  {
    id: 'db-6',
    category: 'Dunia & Budaya',
    question: 'Benua manakah yang tidak memiliki penduduk tetap selain peneliti ilmiah?',
    options: ['Australia', 'Antarktika', 'Amerika Selatan', 'Eropa'],
    correctIndex: 1,
    explanation: 'Antarktika hanya dihuni sementara oleh ilmuwan dan staf stasiun riset dari berbagai negara.',
  },
  {
    id: 'db-7',
    category: 'Dunia & Budaya',
    question: 'Alat musik petik klasik asal Spanyol dengan enam senar yang populer di seluruh dunia adalah...',
    options: ['Ukulele', 'Gitar', 'Mandolin', 'Kecapi'],
    correctIndex: 1,
    explanation: 'Gitar klasik modern enam senar dikembangkan di Spanyol pada abad ke-19.',
  },
  {
    id: 'db-8',
    category: 'Dunia & Budaya',
    question: 'Kota kuno Petra yang dipahat di tebing batu merah terletak di negara...',
    options: ['Mesir', 'Yordania', 'Maroko', 'Turki'],
    correctIndex: 1,
    explanation: 'Petra adalah kota bersejarah bangsa Nabatea yang terletak di selatan Yordania.',
  },
];

const SEEN_STORAGE_KEY = 'koinkuis_recent_question_ids_v1';

function loadSeenIds(): Set<string> {
  try {
    const raw = localStorage.getItem(SEEN_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return new Set(parsed);
    }
  } catch {
    // ignore
  }
  return new Set();
}

function saveSeenIds(ids: string[]): void {
  try {
    localStorage.setItem(SEEN_STORAGE_KEY, JSON.stringify(ids.slice(-300)));
  } catch {
    // ignore
  }
}

function shuffleCuratedOptions(q: QuizQuestion): QuizQuestion {
  const correctText = q.options[q.correctIndex];
  const distractors = q.options.filter((_, idx) => idx !== q.correctIndex);
  return buildShuffledQuestion(q.id, q.category, q.question, correctText, distractors, q.explanation);
}

function generateForCategory(
  category: Exclude<QuizCategory, 'Semua'>,
  seed: number
): QuizQuestion {
  switch (category) {
    case 'Logika & Angka':
      return generateLogicQuestion(seed);
    case 'Sains & Teknologi':
      return generateScienceQuestion(seed);
    case 'Nusantara & Sejarah':
      return generateNusantaraQuestion(seed);
    case 'Dunia & Budaya':
      return generateWorldQuestion(seed);
    case 'Pengetahuan Umum':
    default:
      return generateGeneralQuestion(seed);
  }
}

export function buildQuestionDeck(category: QuizCategory, count = 10): QuizQuestion[] {
  const seen = loadSeenIds();
  const deck: QuizQuestion[] = [];
  const usedInDeck = new Set<string>();

  const curatedPool =
    category === 'Semua'
      ? [...QUIZ_QUESTIONS]
      : QUIZ_QUESTIONS.filter((q) => q.category === category);

  // Shuffle curated pool and pick up to 25% of deck from unseen curated questions
  for (let i = curatedPool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [curatedPool[i], curatedPool[j]] = [curatedPool[j], curatedPool[i]];
  }

  const maxCurated = Math.max(1, Math.floor(count * 0.25));
  for (const q of curatedPool) {
    if (deck.length >= maxCurated) break;
    if (!seen.has(q.id) && !usedInDeck.has(q.id)) {
      usedInDeck.add(q.id);
      deck.push(shuffleCuratedOptions(q));
    }
  }

  const allCats: Exclude<QuizCategory, 'Semua'>[] = [
    'Pengetahuan Umum',
    'Sains & Teknologi',
    'Nusantara & Sejarah',
    'Logika & Angka',
    'Dunia & Budaya',
  ];

  // Fill remaining slots with randomized procedural questions (thousands of unique variations)
  let attempts = 0;
  while (deck.length < count && attempts < count * 20) {
    attempts++;
    const targetCat =
      category === 'Semua' ? allCats[attempts % allCats.length] : category;
    const candidate = generateForCategory(
      targetCat,
      Math.floor(Math.random() * 100000) + attempts
    );

    if (!usedInDeck.has(candidate.id) && (!seen.has(candidate.id) || attempts > count * 8)) {
      usedInDeck.add(candidate.id);
      deck.push(candidate);
    }
  }

  // Final Fisher-Yates shuffle so curated and procedural questions are evenly mixed
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }

  const nextSeen = Array.from(seen);
  deck.forEach((q) => nextSeen.push(q.id));
  saveSeenIds(nextSeen);

  return deck;
}
