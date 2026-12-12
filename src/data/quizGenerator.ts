import { QuizCategory, QuizQuestion } from '../types/game';

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickRandom<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffleArray<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function buildShuffledQuestion(
  id: string,
  category: Exclude<QuizCategory, 'Semua'>,
  question: string,
  correctAnswer: string,
  distractors: string[],
  explanation: string
): QuizQuestion {
  const uniqueDistractors: string[] = [];
  for (const d of distractors) {
    if (d !== correctAnswer && !uniqueDistractors.includes(d)) {
      uniqueDistractors.push(d);
    }
    if (uniqueDistractors.length === 3) break;
  }

  // Fallback safeguard if distractors ever collided
  let guard = 1;
  while (uniqueDistractors.length < 3) {
    const fallback = `${correctAnswer} (${guard++})`;
    if (!uniqueDistractors.includes(fallback)) {
      uniqueDistractors.push(fallback);
    }
  }

  const tagged = [
    { text: correctAnswer, isCorrect: true },
    { text: uniqueDistractors[0], isCorrect: false },
    { text: uniqueDistractors[1], isCorrect: false },
    { text: uniqueDistractors[2], isCorrect: false },
  ];
  shuffleArray(tagged);

  const correctIndex = tagged.findIndex((item) => item.isCorrect) as 0 | 1 | 2 | 3;

  return {
    id,
    category,
    question,
    options: [tagged[0].text, tagged[1].text, tagged[2].text, tagged[3].text],
    correctIndex,
    explanation,
  };
}

function uniqueNumberDistractors(answer: number, offsets: number[], suffix = ''): string[] {
  const used = new Set<number>([answer]);
  const out: string[] = [];
  for (const off of offsets) {
    const cand = answer + off;
    if (!used.has(cand) && cand >= 0) {
      used.add(cand);
      out.push(`${cand.toLocaleString('id-ID')}${suffix}`);
    }
    if (out.length === 3) break;
  }
  let step = 1;
  while (out.length < 3) {
    const cand = answer + step * 3;
    if (!used.has(cand)) {
      used.add(cand);
      out.push(`${cand.toLocaleString('id-ID')}${suffix}`);
    }
    step++;
  }
  return out;
}

// ============================================================================
// DATASETS FOR THOUSANDS OF VERIFIED COMBINATIONS
// ============================================================================

const INDONESIAN_PROVINCES: [string, string][] = [
  ['Aceh', 'Banda Aceh'],
  ['Sumatera Utara', 'Medan'],
  ['Sumatera Barat', 'Padang'],
  ['Riau', 'Pekanbaru'],
  ['Kepulauan Riau', 'Tanjungpinang'],
  ['Jambi', 'Jambi'],
  ['Sumatera Selatan', 'Palembang'],
  ['Bangka Belitung', 'Pangkalpinang'],
  ['Bengkulu', 'Bengkulu'],
  ['Lampung', 'Bandar Lampung'],
  ['DKI Jakarta', 'Jakarta'],
  ['Jawa Barat', 'Bandung'],
  ['Banten', 'Serang'],
  ['Jawa Tengah', 'Semarang'],
  ['DI Yogyakarta', 'Yogyakarta'],
  ['Jawa Timur', 'Surabaya'],
  ['Bali', 'Denpasar'],
  ['Nusa Tenggara Barat', 'Mataram'],
  ['Nusa Tenggara Timur', 'Kupang'],
  ['Kalimantan Barat', 'Pontianak'],
  ['Kalimantan Tengah', 'Palangka Raya'],
  ['Kalimantan Selatan', 'Banjarbaru'],
  ['Kalimantan Timur', 'Samarinda'],
  ['Kalimantan Utara', 'Tanjung Selor'],
  ['Sulawesi Utara', 'Manado'],
  ['Gorontalo', 'Gorontalo'],
  ['Sulawesi Tengah', 'Palu'],
  ['Sulawesi Barat', 'Mamuju'],
  ['Sulawesi Selatan', 'Makassar'],
  ['Sulawesi Tenggara', 'Kendari'],
  ['Maluku', 'Ambon'],
  ['Maluku Utara', 'Sofifi'],
  ['Papua', 'Jayapura'],
  ['Papua Barat', 'Manokwari'],
  ['Papua Selatan', 'Merauke'],
  ['Papua Tengah', 'Nabire'],
  ['Papua Pegunungan', 'Jayawijaya'],
  ['Papua Barat Daya', 'Sorong'],
];

const REGIONAL_HERITAGE: { item: string; region: string; type: string }[] = [
  { item: 'Tari Saman', region: 'Aceh', type: 'tarian tradisional' },
  { item: 'Rumah Gadang', region: 'Sumatera Barat', type: 'rumah adat' },
  { item: 'Tari Piring', region: 'Sumatera Barat', type: 'tarian tradisional' },
  { item: 'Tari Tor-Tor', region: 'Sumatera Utara', type: 'tarian tradisional' },
  { item: 'Angklung', region: 'Jawa Barat', type: 'alat musik bambu' },
  { item: 'Tari Jaipong', region: 'Jawa Barat', type: 'tarian tradisional' },
  { item: 'Rumah Joglo', region: 'Jawa Tengah', type: 'rumah adat' },
  { item: 'Tari Kecak', region: 'Bali', type: 'tarian tradisional' },
  { item: 'Tari Pendet', region: 'Bali', type: 'tarian tradisional' },
  { item: 'Sasando', region: 'Nusa Tenggara Timur', type: 'alat musik petik' },
  { item: 'Rumah Tongkonan', region: 'Sulawesi Selatan', type: 'rumah adat' },
  { item: 'Tari Kipas Pakarena', region: 'Sulawesi Selatan', type: 'tarian tradisional' },
  { item: 'Tifa', region: 'Papua', type: 'alat musik pukul' },
  { item: 'Rumah Honai', region: 'Papua Pegunungan', type: 'rumah adat' },
  { item: 'Rencong', region: 'Aceh', type: 'senjata tradisional' },
  { item: 'Mandau', region: 'Kalimantan', type: 'senjata tradisional' },
  { item: 'Kolintang', region: 'Sulawesi Utara', type: 'alat musik pukul kayu' },
  { item: 'Reog Ponorogo', region: 'Jawa Timur', type: 'kesenian tradisional' },
  { item: 'Ondel-Ondel', region: 'DKI Jakarta', type: 'ikon kesenian Betawi' },
  { item: 'Tari Bedhaya', region: 'DI Yogyakarta', type: 'tarian keraton' },
];

const WORLD_COUNTRIES: {
  country: string;
  capital: string;
  currency: string;
  continent: string;
}[] = [
  { country: 'Indonesia', capital: 'Jakarta', currency: 'Rupiah', continent: 'Asia' },
  { country: 'Malaysia', capital: 'Kuala Lumpur', currency: 'Ringgit', continent: 'Asia' },
  { country: 'Singapura', capital: 'Singapura', currency: 'Dolar Singapura', continent: 'Asia' },
  { country: 'Thailand', capital: 'Bangkok', currency: 'Baht', continent: 'Asia' },
  { country: 'Vietnam', capital: 'Hanoi', currency: 'Dong', continent: 'Asia' },
  { country: 'Filipina', capital: 'Manila', currency: 'Peso Filipina', continent: 'Asia' },
  { country: 'Jepang', capital: 'Tokyo', currency: 'Yen', continent: 'Asia' },
  { country: 'Korea Selatan', capital: 'Seoul', currency: 'Won', continent: 'Asia' },
  { country: 'Tiongkok', capital: 'Beijing', currency: 'Yuan (Renminbi)', continent: 'Asia' },
  { country: 'India', capital: 'New Delhi', currency: 'Rupee', continent: 'Asia' },
  { country: 'Arab Saudi', capital: 'Riyadh', currency: 'Riyal', continent: 'Asia' },
  { country: 'Turki', capital: 'Ankara', currency: 'Lira Turki', continent: 'Asia' },
  { country: 'Uni Emirat Arab', capital: 'Abu Dhabi', currency: 'Dirham', continent: 'Asia' },
  { country: 'Qatar', capital: 'Doha', currency: 'Riyal Qatar', continent: 'Asia' },
  { country: 'Pakistan', capital: 'Islamabad', currency: 'Rupee Pakistan', continent: 'Asia' },
  { country: 'Inggris', capital: 'London', currency: 'Pound Sterling', continent: 'Eropa' },
  { country: 'Prancis', capital: 'Paris', currency: 'Euro', continent: 'Eropa' },
  { country: 'Jerman', capital: 'Berlin', currency: 'Euro', continent: 'Eropa' },
  { country: 'Italia', capital: 'Roma', currency: 'Euro', continent: 'Eropa' },
  { country: 'Spanyol', capital: 'Madrid', currency: 'Euro', continent: 'Eropa' },
  { country: 'Belanda', capital: 'Amsterdam', currency: 'Euro', continent: 'Eropa' },
  { country: 'Swiss', capital: 'Bern', currency: 'Franc Swiss', continent: 'Eropa' },
  { country: 'Swedia', capital: 'Stockholm', currency: 'Krona Swedia', continent: 'Eropa' },
  { country: 'Norwegia', capital: 'Oslo', currency: 'Krone Norwegia', continent: 'Eropa' },
  { country: 'Portugal', capital: 'Lisbon', currency: 'Euro', continent: 'Eropa' },
  { country: 'Yunani', capital: 'Athena', currency: 'Euro', continent: 'Eropa' },
  { country: 'Polandia', capital: 'Warsawa', currency: 'Zloty', continent: 'Eropa' },
  { country: 'Austria', capital: 'Wina', currency: 'Euro', continent: 'Eropa' },
  { country: 'Rusia', capital: 'Moskow', currency: 'Rubel', continent: 'Eropa' },
  { country: 'Amerika Serikat', capital: 'Washington, D.C.', currency: 'Dolar AS', continent: 'Amerika Utara' },
  { country: 'Kanada', capital: 'Ottawa', currency: 'Dolar Kanada', continent: 'Amerika Utara' },
  { country: 'Meksiko', capital: 'Mexico City', currency: 'Peso Meksiko', continent: 'Amerika Utara' },
  { country: 'Brasil', capital: 'Brasilia', currency: 'Real Brasil', continent: 'Amerika Selatan' },
  { country: 'Argentina', capital: 'Buenos Aires', currency: 'Peso Argentina', continent: 'Amerika Selatan' },
  { country: 'Kolombia', capital: 'Bogota', currency: 'Peso Kolombia', continent: 'Amerika Selatan' },
  { country: 'Peru', capital: 'Lima', currency: 'Sol', continent: 'Amerika Selatan' },
  { country: 'Chili', capital: 'Santiago', currency: 'Peso Chili', continent: 'Amerika Selatan' },
  { country: 'Mesir', capital: 'Kairo', currency: 'Pound Mesir', continent: 'Afrika' },
  { country: 'Maroko', capital: 'Rabat', currency: 'Dirham Maroko', continent: 'Afrika' },
  { country: 'Afrika Selatan', capital: 'Pretoria', currency: 'Rand', continent: 'Afrika' },
  { country: 'Nigeria', capital: 'Abuja', currency: 'Naira', continent: 'Afrika' },
  { country: 'Kenya', capital: 'Nairobi', currency: 'Shilling Kenya', continent: 'Afrika' },
  { country: 'Australia', capital: 'Canberra', currency: 'Dolar Australia', continent: 'Oseania' },
  { country: 'Selandia Baru', capital: 'Wellington', currency: 'Dolar Selandia Baru', continent: 'Oseania' },
];

const ELEMENTS: { number: number; symbol: string; name: string }[] = [
  { number: 1, symbol: 'H', name: 'Hidrogen' },
  { number: 2, symbol: 'He', name: 'Helium' },
  { number: 3, symbol: 'Li', name: 'Litium' },
  { number: 6, symbol: 'C', name: 'Karbon' },
  { number: 7, symbol: 'N', name: 'Nitrogen' },
  { number: 8, symbol: 'O', name: 'Oksigen' },
  { number: 10, symbol: 'Ne', name: 'Neon' },
  { number: 11, symbol: 'Na', name: 'Natrium' },
  { number: 12, symbol: 'Mg', name: 'Magnesium' },
  { number: 13, symbol: 'Al', name: 'Aluminium' },
  { number: 14, symbol: 'Si', name: 'Silikon' },
  { number: 15, symbol: 'P', name: 'Fosfor' },
  { number: 16, symbol: 'S', name: 'Belerang (Sulfur)' },
  { number: 17, symbol: 'Cl', name: 'Klorin' },
  { number: 19, symbol: 'K', name: 'Kalium' },
  { number: 20, symbol: 'Ca', name: 'Kalsium' },
  { number: 22, symbol: 'Ti', name: 'Titanium' },
  { number: 26, symbol: 'Fe', name: 'Besi (Ferrum)' },
  { number: 28, symbol: 'Ni', name: 'Nikel' },
  { number: 29, symbol: 'Cu', name: 'Tembaga (Cuprum)' },
  { number: 30, symbol: 'Zn', name: 'Seng (Zinc)' },
  { number: 47, symbol: 'Ag', name: 'Perak (Argentum)' },
  { number: 50, symbol: 'Sn', name: 'Timah (Stannum)' },
  { number: 53, symbol: 'I', name: 'Iodium' },
  { number: 78, symbol: 'Pt', name: 'Platina' },
  { number: 79, symbol: 'Au', name: 'Emas (Aurum)' },
  { number: 80, symbol: 'Hg', name: 'Raksa (Merkuri)' },
  { number: 82, symbol: 'Pb', name: 'Timbal (Plumbum)' },
  { number: 92, symbol: 'U', name: 'Uranium' },
];

const KBBI_PAIRS: { word: string; synonym: string; antonym: string }[] = [
  { word: 'Absolut', synonym: 'Mutlak', antonym: 'Relatif' },
  { word: 'Akurat', synonym: 'Tepat', antonym: 'Meleset' },
  { word: 'Dinamis', synonym: 'Bergerak aktif', antonym: 'Statis' },
  { word: 'Efisien', synonym: 'Tepat guna', antonym: 'Boros' },
  { word: 'Eksplisit', synonym: 'Tersurat', antonym: 'Implisit' },
  { word: 'Fiktif', synonym: 'Khayalan', antonym: 'Nyata' },
  { word: 'Global', synonym: 'Mendunia', antonym: 'Lokal' },
  { word: 'Harmonis', synonym: 'Selaras', antonym: 'Sumbang' },
  { word: 'Inovatif', synonym: 'Pembaruan', antonym: 'Konservatif' },
  { word: 'Kolektif', synonym: 'Bersama', antonym: 'Individual' },
  { word: 'Kompleks', synonym: 'Rumit', antonym: 'Sederhana' },
  { word: 'Konkret', synonym: 'Nyata', antonym: 'Abstrak' },
  { word: 'Optimis', synonym: 'Penuh harapan', antonym: 'Pesimis' },
  { word: 'Permanen', synonym: 'Tetap', antonym: 'Sementara' },
  { word: 'Progresif', synonym: 'Maju', antonym: 'Regresif' },
  { word: 'Signifikan', synonym: 'Bermakna penting', antonym: 'Sepele' },
  { word: 'Stabil', synonym: 'Mantap', antonym: 'Labil' },
  { word: 'Transparan', synonym: 'Terbuka', antonym: 'Tertutup' },
  { word: 'Valid', synonym: 'Sahih', antonym: 'Cacat' },
  { word: 'Vital', synonym: 'Sangat penting', antonym: 'Sekunder' },
];

const GENERAL_FACTS: { q: string; a: string; d: string[]; exp: string }[] = [
  {
    q: 'Manakah planet terbesar di Tata Surya?',
    a: 'Yupiter',
    d: ['Saturnus', 'Uranus', 'Neptunus'],
    exp: 'Yupiter adalah raksasa gas dengan diameter sekitar 11 kali diameter Bumi.',
  },
  {
    q: 'Planet manakah yang paling dekat dengan Matahari?',
    a: 'Merkurius',
    d: ['Venus', 'Mars', 'Bumi'],
    exp: 'Merkurius mengorbit Matahari pada jarak rata-rata ~57,9 juta km.',
  },
  {
    q: 'Planet manakah yang paling terkenal dengan sistem cincin es dan debunya?',
    a: 'Saturnus',
    d: ['Yupiter', 'Neptunus', 'Uranus'],
    exp: 'Saturnus memiliki sistem cincin paling lebar dan terang yang mudah diamati teleskop.',
  },
  {
    q: 'Satelit alami satu-satunya yang mengorbit Bumi adalah...',
    a: 'Bulan',
    d: ['Phobos', 'Titan', 'Europa'],
    exp: 'Bulan berjarak rata-rata 384.400 km dari Bumi.',
  },
  {
    q: 'Proses tumbuhan hijau membuat makanan menggunakan energi cahaya disebut...',
    a: 'Fotosintesis',
    d: ['Respirasi', 'Transpirasi', 'Fermentasi'],
    exp: 'Fotosintesis mengubah karbon dioksida dan air menjadi glukosa serta oksigen.',
  },
  {
    q: 'Zat hijau daun yang berperan menangkap cahaya pada fotosintesis adalah...',
    a: 'Klorofil',
    d: ['Hemoglobin', 'Melanin', 'Keratin'],
    exp: 'Klorofil berada di dalam kloroplas sel tumbuhan dan menyerap spektrum merah-biru.',
  },
  {
    q: 'Bagian darah manusia yang bertugas membawa oksigen ke seluruh tubuh adalah...',
    a: 'Sel darah merah (Eritrosit)',
    d: ['Sel darah putih (Leukosit)', 'Keping darah (Trombosit)', 'Plasma getah bening'],
    exp: 'Eritrosit mengandung hemoglobin yang mengikat oksigen dari paru-paru.',
  },
  {
    q: 'Olahraga bulu tangkis menggunakan kok yang umumnya terbuat dari bulu...',
    a: 'Angsa',
    d: ['Ayam', 'Merpati', 'Elang'],
    exp: 'Kok turnamen standar memakai 16 helai bulu sayap angsa yang simetris.',
  },
  {
    q: 'Jumlah pemain inti dalam satu tim sepak bola di lapangan adalah...',
    a: '11 orang',
    d: ['9 orang', '10 orang', '12 orang'],
    exp: 'Setiap tim sepak bola menurunkan maksimal 11 pemain termasuk 1 penjaga gawang.',
  },
  {
    q: 'Jumlah pemain inti dalam satu tim bola basket di lapangan adalah...',
    a: '5 orang',
    d: ['6 orang', '7 orang', '11 orang'],
    exp: 'Bola basket dimainkan oleh 5 pemain inti per tim di atas lapangan.',
  },
  {
    q: 'Alat untuk mengukur gempa bumi disebut...',
    a: 'Seismograf',
    d: ['Barometer', 'Anemometer', 'Higrometer'],
    exp: 'Seismograf merekam gelombang getaran kerak bumi akibat gempa.',
  },
  {
    q: 'Alat untuk mengukur tekanan udara disebut...',
    a: 'Barometer',
    d: ['Termometer', 'Anemometer', 'Amperemeter'],
    exp: 'Barometer mengukur tekanan atmosfer dalam satuan Pascal, bar, atau atm.',
  },
  {
    q: 'Mamalia laut terbesar di dunia yang pernah hidup di Bumi adalah...',
    a: 'Paus Biru',
    d: ['Hiu Paus', 'Orca', 'Paus Sperma'],
    exp: 'Paus Biru (Balaenoptera musculus) dapat tumbuh hingga panjang 30 meter.',
  },
  {
    q: 'Burung terbesar di dunia yang tidak bisa terbang namun mampu berlari cepat adalah...',
    a: 'Burung Unta',
    d: ['Emu', 'Kasuari', 'Penguin Kaisar'],
    exp: 'Burung Unta dapat berlari hingga 70 km/jam di padang savana Afrika.',
  },
];

// ============================================================================
// PROCEDURAL GENERATORS PER CATEGORY
// ============================================================================

export function generateLogicQuestion(seedIndex: number): QuizQuestion {
  const variant = seedIndex % 7;

  if (variant === 0) {
    // Arithmetic mix: A * B +/- C
    const a = randInt(11, 35);
    const b = randInt(4, 18);
    const c = randInt(12, 95);
    const isAdd = Math.random() > 0.5;
    const ans = isAdd ? a * b + c : Math.max(10, a * b - c);
    const expr = isAdd ? `${a} × ${b} + ${c}` : `${a} × ${b} − ${c}`;
    const qId = `gen-la-arith-${a}-${b}-${c}-${isAdd ? 'p' : 'm'}`;
    return buildShuffledQuestion(
      qId,
      'Logika & Angka',
      `Berapakah hasil dari ${expr}?`,
      ans.toLocaleString('id-ID'),
      uniqueNumberDistractors(ans, [-10, 10, -20, 20, -4, 6]),
      `Perkalian dikerjakan dahulu: ${a} × ${b} = ${a * b}, lalu ${
        isAdd ? `ditambah ${c}` : `dikurangi ${c}`
      } menjadi ${ans.toLocaleString('id-ID')}.`
    );
  }

  if (variant === 1) {
    // Percentage discount
    const basePrices = [100, 150, 200, 250, 300, 400, 500, 600, 800, 1000];
    const discounts = [10, 15, 20, 25, 30, 40, 50];
    const baseK = pickRandom(basePrices);
    const disc = pickRandom(discounts);
    const price = baseK * 1000;
    const finalPrice = price - (price * disc) / 100;
    const qId = `gen-la-disc-${baseK}-${disc}`;
    return buildShuffledQuestion(
      qId,
      'Logika & Angka',
      `Sebuah barang seharga Rp ${price.toLocaleString('id-ID')} mendapat diskon ${disc}%. Berapa harga akhirnya?`,
      `Rp ${finalPrice.toLocaleString('id-ID')}`,
      [
        `Rp ${(finalPrice - 15000).toLocaleString('id-ID')}`,
        `Rp ${(finalPrice + 25000).toLocaleString('id-ID')}`,
        `Rp ${((price * disc) / 100).toLocaleString('id-ID')}`,
        `Rp ${(finalPrice + 10000).toLocaleString('id-ID')}`,
      ],
      `Potongan ${disc}% adalah Rp ${((price * disc) / 100).toLocaleString(
        'id-ID'
      )}, sehingga harga akhirnya Rp ${finalPrice.toLocaleString('id-ID')}.`
    );
  }

  if (variant === 2) {
    // Arithmetic / Quadratic sequence
    const start = randInt(2, 18);
    const step = randInt(3, 14);
    const seq = [start, start + step, start + step * 2, start + step * 3, start + step * 4];
    const ans = start + step * 5;
    const qId = `gen-la-seq-${start}-${step}`;
    return buildShuffledQuestion(
      qId,
      'Logika & Angka',
      `Lanjutkan pola deret angka berikut: ${seq.join(', ')}, ...`,
      ans.toLocaleString('id-ID'),
      uniqueNumberDistractors(ans, [-step, step, -2, 4, -5, 7]),
      `Setiap suku bertambah tetap +${step}, maka ${seq[4]} + ${step} = ${ans}.`
    );
  }

  if (variant === 3) {
    // Speed / Distance / Time
    const speed = randInt(4, 12) * 10; // 40..120 km/jam
    const hours = pickRandom([1.5, 2, 2.5, 3, 3.5, 4, 5]);
    const dist = speed * hours;
    const qId = `gen-la-dist-${speed}-${hours}`;
    return buildShuffledQuestion(
      qId,
      'Logika & Angka',
      `Sebuah kendaraan melaju dengan kecepatan tetap ${speed} km/jam selama ${String(hours).replace(
        '.',
        ','
      )} jam. Berapa jarak tempuhnya?`,
      `${dist} km`,
      uniqueNumberDistractors(dist, [-20, 20, -40, 30, 50], ' km'),
      `Jarak = Kecepatan × Waktu = ${speed} × ${hours} = ${dist} km.`
    );
  }

  if (variant === 4) {
    // Square & Square root
    const n = randInt(11, 35);
    const sq = n * n;
    const askRoot = Math.random() > 0.45;
    const qId = `gen-la-sq-${n}-${askRoot ? 'r' : 'p'}`;
    if (askRoot) {
      return buildShuffledQuestion(
        qId,
        'Logika & Angka',
        `Berapakah nilai akar kuadrat dari ${sq.toLocaleString('id-ID')} (√${sq})?`,
        String(n),
        uniqueNumberDistractors(n, [-2, 2, -1, 3, 4]),
        `Karena ${n} × ${n} = ${sq.toLocaleString('id-ID')}, maka √${sq} = ${n}.`
      );
    }
    return buildShuffledQuestion(
      qId,
      'Logika & Angka',
      `Berapakah hasil dari ${n}² (${n} pangkat 2)?`,
      sq.toLocaleString('id-ID'),
      uniqueNumberDistractors(sq, [-20, 20, -10, 40, -15]),
      `${n} × ${n} = ${sq.toLocaleString('id-ID')}.`
    );
  }

  if (variant === 5) {
    // Simple Linear Algebra: a*x + b = c
    const a = randInt(2, 9);
    const x = randInt(3, 25);
    const b = randInt(4, 30);
    const c = a * x + b;
    const qId = `gen-la-alg-${a}-${x}-${b}`;
    return buildShuffledQuestion(
      qId,
      'Logika & Angka',
      `Jika ${a}x + ${b} = ${c}, berapakah nilai x?`,
      String(x),
      uniqueNumberDistractors(x, [-2, 2, -1, 3, 5]),
      `${a}x = ${c} − ${b} = ${c - b}, sehingga x = ${c - b} ÷ ${a} = ${x}.`
    );
  }

  // Variant 6: Unit price multiplication
  const unitPrice = randInt(3, 18) * 1000;
  const qty1 = randInt(2, 5);
  const qty2 = randInt(6, 12);
  const total1 = unitPrice * qty1;
  const total2 = unitPrice * qty2;
  const qId = `gen-la-ratio-${unitPrice}-${qty1}-${qty2}`;
  return buildShuffledQuestion(
    qId,
    'Logika & Angka',
    `Jika ${qty1} buku tulis berharga Rp ${total1.toLocaleString(
      'id-ID'
    )}, berapakah harga ${qty2} buku yang sama?`,
    `Rp ${total2.toLocaleString('id-ID')}`,
    [
      `Rp ${(total2 - unitPrice).toLocaleString('id-ID')}`,
      `Rp ${(total2 + unitPrice).toLocaleString('id-ID')}`,
      `Rp ${(total2 + unitPrice * 2).toLocaleString('id-ID')}`,
      `Rp ${(total2 - unitPrice * 2).toLocaleString('id-ID')}`,
    ],
    `Harga 1 buku adalah Rp ${unitPrice.toLocaleString('id-ID')}, maka ${qty2} buku = Rp ${total2.toLocaleString(
      'id-ID'
    )}.`
  );
}

export function generateScienceQuestion(seedIndex: number): QuizQuestion {
  const mode = seedIndex % 5;

  if (mode === 0) {
    // Periodic Table: Symbol -> Name
    const el = pickRandom(ELEMENTS);
    const others = shuffleArray(ELEMENTS.filter((e) => e.symbol !== el.symbol)).slice(0, 3);
    return buildShuffledQuestion(
      `gen-st-sym-${el.symbol}`,
      'Sains & Teknologi',
      `Unsur kimia dengan simbol "${el.symbol}" pada tabel periodik adalah...`,
      el.name,
      others.map((o) => o.name),
      `Simbol "${el.symbol}" mewakili unsur ${el.name} dengan nomor atom ${el.number}.`
    );
  }

  if (mode === 1) {
    // Periodic Table: Name -> Symbol
    const el = pickRandom(ELEMENTS);
    const others = shuffleArray(ELEMENTS.filter((e) => e.symbol !== el.symbol)).slice(0, 3);
    return buildShuffledQuestion(
      `gen-st-name-${el.symbol}`,
      'Sains & Teknologi',
      `Apakah simbol kimia untuk unsur ${el.name}?`,
      el.symbol,
      others.map((o) => o.symbol),
      `Dalam tabel periodik, ${el.name} dilambangkan dengan "${el.symbol}".`
    );
  }

  if (mode === 2) {
    // Temperature Conversion (C -> F or C -> K)
    const c = randInt(1, 20) * 5; // multiples of 5 for clean integer Fahrenheit!
    const toKelvin = Math.random() > 0.5;
    if (toKelvin) {
      const k = c + 273;
      return buildShuffledQuestion(
        `gen-st-kelvin-${c}`,
        'Sains & Teknologi',
        `Suhu ${c}°C jika dikonversi ke skala Kelvin (K) bernilai sekitar...`,
        `${k} K`,
        uniqueNumberDistractors(k, [-10, 10, -273, 25, -20], ' K'),
        `Konversi Celcius ke Kelvin: K = °C + 273 = ${c} + 273 = ${k} K.`
      );
    }
    const f = Math.round((c * 9) / 5 + 32);
    return buildShuffledQuestion(
      `gen-st-fahr-${c}`,
      'Sains & Teknologi',
      `Suhu ${c}°C setara dengan berapa derajat Fahrenheit (°F)?`,
      `${f}°F`,
      uniqueNumberDistractors(f, [-18, 18, -9, 12, -12], '°F'),
      `Rumus °F = (9/5 × ${c}) + 32 = ${f}°F.`
    );
  }

  if (mode === 3) {
    // Physics F = m * a or V = I * R
    const isOhm = Math.random() > 0.5;
    if (isOhm) {
      const current = randInt(2, 15);
      const resistance = randInt(3, 25);
      const voltage = current * resistance;
      return buildShuffledQuestion(
        `gen-st-ohm-${current}-${resistance}`,
        'Sains & Teknologi',
        `Menurut Hukum Ohm, arus ${current} Ampere yang mengalir melalui hambatan ${resistance} Ohm menghasilkan tegangan sebesar...`,
        `${voltage} Volt`,
        uniqueNumberDistractors(voltage, [-10, 10, -resistance, resistance, 15], ' Volt'),
        `V = I × R = ${current} A × ${resistance} Ω = ${voltage} Volt.`
      );
    }
    const mass = randInt(2, 20);
    const accel = randInt(2, 12);
    const force = mass * accel;
    return buildShuffledQuestion(
      `gen-st-newton-${mass}-${accel}`,
      'Sains & Teknologi',
      `Benda bermassa ${mass} kg dipercepat sebesar ${accel} m/s². Berapakah gaya yang bekerja padanya?`,
      `${force} Newton`,
      uniqueNumberDistractors(force, [-6, 6, -mass, accel, 12], ' Newton'),
      `Hukum II Newton: F = m × a = ${mass} × ${accel} = ${force} Newton.`
    );
  }

  // Binary / Computing conversion
  const dec = randInt(5, 63);
  const bin = dec.toString(2);
  const askToBinary = Math.random() > 0.5;
  if (askToBinary) {
    const distractors = [
      (dec + 1).toString(2),
      (dec - 1).toString(2),
      (dec + 2).toString(2),
      (dec + 4).toString(2),
    ];
    return buildShuffledQuestion(
      `gen-st-bin-${dec}`,
      'Sains & Teknologi',
      `Angka desimal ${dec} jika ditulis dalam bilangan biner adalah...`,
      bin,
      distractors,
      `Dalam sistem biner berbasis 2, ${dec} direpresentasikan sebagai ${bin}.`
    );
  }
  return buildShuffledQuestion(
    `gen-st-dec-${dec}`,
    'Sains & Teknologi',
    `Bilangan biner ${bin} setara dengan angka desimal...`,
    String(dec),
    uniqueNumberDistractors(dec, [-2, 2, -1, 4, 8]),
    `Konversi biner ${bin} ke basis 10 menghasilkan ${dec}.`
  );
}

export function generateNusantaraQuestion(seedIndex: number): QuizQuestion {
  const mode = seedIndex % 3;

  if (mode === 0) {
    const [prov, cap] = pickRandom(INDONESIAN_PROVINCES);
    const others = shuffleArray(
      INDONESIAN_PROVINCES.filter(([, c]) => c !== cap)
    )
      .slice(0, 3)
      .map(([, c]) => c);
    return buildShuffledQuestion(
      `gen-ns-cap-${prov}`,
      'Nusantara & Sejarah',
      `Ibu kota dari Provinsi ${prov} adalah...`,
      cap,
      others,
      `${cap} adalah pusat pemerintahan resmi Provinsi ${prov}.`
    );
  }

  if (mode === 1) {
    const [prov, cap] = pickRandom(INDONESIAN_PROVINCES);
    const others = shuffleArray(
      INDONESIAN_PROVINCES.filter(([p]) => p !== prov)
    )
      .slice(0, 3)
      .map(([p]) => p);
    return buildShuffledQuestion(
      `gen-ns-prov-${cap}`,
      'Nusantara & Sejarah',
      `Kota ${cap} merupakan ibu kota dari provinsi mana di Indonesia?`,
      prov,
      others,
      `Kota ${cap} merupakan ibu kota Provinsi ${prov}.`
    );
  }

  const her = pickRandom(REGIONAL_HERITAGE);
  const others = shuffleArray(
    Array.from(new Set(REGIONAL_HERITAGE.filter((h) => h.region !== her.region).map((h) => h.region)))
  ).slice(0, 3);
  return buildShuffledQuestion(
    `gen-ns-her-${her.item}`,
    'Nusantara & Sejarah',
    `${her.item} merupakan ${her.type} yang berasal dari daerah...`,
    her.region,
    others,
    `${her.item} adalah warisan ${her.type} khas ${her.region}.`
  );
}

export function generateWorldQuestion(seedIndex: number): QuizQuestion {
  const mode = seedIndex % 3;
  const target = pickRandom(WORLD_COUNTRIES);

  if (mode === 0) {
    const others = shuffleArray(
      WORLD_COUNTRIES.filter((c) => c.capital !== target.capital)
    )
      .slice(0, 3)
      .map((c) => c.capital);
    return buildShuffledQuestion(
      `gen-db-cap-${target.country}`,
      'Dunia & Budaya',
      `Apakah ibu kota resmi negara ${target.country}?`,
      target.capital,
      others,
      `Ibu kota negara ${target.country} adalah ${target.capital}.`
    );
  }

  if (mode === 1) {
    const others = shuffleArray(
      Array.from(new Set(WORLD_COUNTRIES.filter((c) => c.currency !== target.currency).map((c) => c.currency)))
    ).slice(0, 3);
    return buildShuffledQuestion(
      `gen-db-cur-${target.country}`,
      'Dunia & Budaya',
      `Mata uang resmi yang digunakan di negara ${target.country} adalah...`,
      target.currency,
      others,
      `${target.country} menggunakan mata uang resmi ${target.currency}.`
    );
  }

  const continents = ['Asia', 'Eropa', 'Amerika Utara', 'Amerika Selatan', 'Afrika', 'Oseania'];
  const others = shuffleArray(continents.filter((con) => con !== target.continent)).slice(0, 3);
  return buildShuffledQuestion(
    `gen-db-con-${target.country}`,
    'Dunia & Budaya',
    `Negara ${target.country} terletak di kawasan benua...`,
    target.continent,
    others,
    `Secara geografis, ${target.country} berada di benua ${target.continent}.`
  );
}

export function generateGeneralQuestion(seedIndex: number): QuizQuestion {
  const mode = seedIndex % 3;

  if (mode === 0) {
    const pair = pickRandom(KBBI_PAIRS);
    const others = shuffleArray(
      KBBI_PAIRS.filter((p) => p.synonym !== pair.synonym).map((p) => p.synonym)
    ).slice(0, 3);
    return buildShuffledQuestion(
      `gen-pu-syn-${pair.word}`,
      'Pengetahuan Umum',
      `Sinonim (persamaan kata) yang paling tepat untuk kata "${pair.word}" adalah...`,
      pair.synonym,
      others,
      `Menurut KBBI, "${pair.word}" bersinonim dengan "${pair.synonym}".`
    );
  }

  if (mode === 1) {
    const pair = pickRandom(KBBI_PAIRS);
    const others = shuffleArray(
      KBBI_PAIRS.filter((p) => p.antonym !== pair.antonym).map((p) => p.antonym)
    ).slice(0, 3);
    return buildShuffledQuestion(
      `gen-pu-ant-${pair.word}`,
      'Pengetahuan Umum',
      `Antonim (lawan kata) yang paling tepat untuk kata "${pair.word}" adalah...`,
      pair.antonym,
      others,
      `Lawan kata dari "${pair.word}" adalah "${pair.antonym}".`
    );
  }

  const fact = pickRandom(GENERAL_FACTS);
  return buildShuffledQuestion(
    `gen-pu-fact-${fact.q.slice(0, 20)}`,
    'Pengetahuan Umum',
    fact.q,
    fact.a,
    fact.d,
    fact.exp
  );
}
