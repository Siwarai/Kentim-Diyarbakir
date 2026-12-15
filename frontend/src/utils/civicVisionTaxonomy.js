/**
 * Kentim Diyarbakır — Görsel Sınıflandırma Taksonomisi (CLIP Zero-Shot + CV)
 *
 * Her belediye kategorisi için:
 *  - CLIP vision-language modeline verilecek görsel prompt adayları (prompts)
 *  - Eşleşen belediye birimi (departmentName)
 *  - Otomatik önerilecek başlık ve açıklama taslağı
 *  - Öncelik seviyesi ve Türkçe analiz özeti
 */

export const CIVIC_VISION_TAXONOMY = [
  {
    categoryCode: 'WASTE',
    categoryName: 'Çöp Birikintisi, Atık ve Çevre Temizliği',
    departmentName: 'Çevre Koruma Dairesi',
    shortLabel: 'Çöp / Atık',
    priority: 'NORMAL',
    suggestedTitle: 'Çöp Konteyneri Taşması ve Çevre Kirliliği',
    suggestedDescription: 'Görüntü işleme analizine göre bölgede çöp/atık birikintisi tespit edildi. Çevre Koruma ekiplerinin temizlik müdahalesi talep edilmektedir.',
    tags: ['cop_konteyneri', 'atik_birikintisi', 'cevre_temizligi'],
    prompts: [
      'an overflowing garbage dumpster or trash bin with litter on the street',
      'a pile of rubbish, plastic trash bags, and waste dumped outdoors on the ground',
      'dirty city street covered with garbage, litter, and municipal solid waste'
    ]
  },
  {
    categoryCode: 'ROAD_DAMAGE',
    categoryName: 'Yol, Asfalt ve Kaldırım Hasarı',
    departmentName: 'Fen İşleri / Karayolları',
    shortLabel: 'Yol / Asfalt Hasarı',
    priority: 'HIGH',
    suggestedTitle: 'Yol Asfaltında Çukur ve Yüzey Bozulması',
    suggestedDescription: 'Görüntü işleme analizine göre yol/kaldırım yüzeyinde çukur, çatlak veya asfalt deformasyonu tespit edildi. Fen İşleri / Karayolları onarım ekibi yönlendirilmesi talep edilmektedir.',
    tags: ['asfalt_cukuru', 'yol_bozulmasi', 'kaldirim_hasari'],
    prompts: [
      'a deep pothole or cracked broken damaged asphalt road surface',
      'broken concrete sidewalk pavement tiles or damaged stone walkway',
      'dug up street road construction rubble and damaged highway pavement'
    ]
  },
  {
    categoryCode: 'WATER',
    categoryName: 'Su Arızası, Boru Patlağı ve Altyapı',
    departmentName: 'DİSKİ Genel Müdürlüğü',
    shortLabel: 'Su / Altyapı (DİSKİ)',
    priority: 'HIGH',
    suggestedTitle: 'Su Borusu Patlağı / Altyapı Su Sızıntısı',
    suggestedDescription: 'Görüntü işleme analizine göre bölgede su taşkını, boru patlağı veya mazgal tıkanıklığı tespit edildi. DİSKİ arıza ekiplerinin acil müdahalesi talep edilmektedir.',
    tags: ['su_patlagi', 'mazgal_tikanikligi', 'diski_altyapi'],
    prompts: [
      'a burst water pipe leaking water onto a flooded city street',
      'flooded road with muddy water puddle overflowing from sewer manhole drain',
      'broken street storm drain grate with standing water and sewage leak'
    ]
  },
  {
    categoryCode: 'ELECTRICITY',
    categoryName: 'Elektrik Kesintisi, Trafo ve Aydınlatma Arızası',
    departmentName: 'Fen İşleri / DEDAŞ',
    shortLabel: 'Elektrik / Trafo',
    priority: 'HIGH',
    suggestedTitle: 'Elektrik Direği / Kablo / Trafo Arızası',
    suggestedDescription: 'Görüntü işleme analizine göre elektrik direği, enerji kablosu veya trafo kutusunda hasar/risk tespit edildi. Fen İşleri ve DEDAŞ ekiplerinin kontrolü talep edilmektedir.',
    tags: ['elektrik_diregi', 'kablo_hasari', 'trafo_arizasi'],
    prompts: [
      'damaged electrical utility pole with tangled hanging power lines and cables',
      'broken outdoor electrical transformer box or exposed utility wires on street',
      'fallen power line or damaged electric pole near a city road'
    ]
  },
  {
    categoryCode: 'LIGHTING',
    categoryName: 'Sokak Lambası ve Elektrik Kesintisi',
    departmentName: 'Fen İşleri',
    shortLabel: 'Sokak Aydınlatması',
    priority: 'NORMAL',
    suggestedTitle: 'Arızalı / Yanmayan Sokak Aydınlatma Direği',
    suggestedDescription: 'Görüntü işleme analizine göre sokak lambasında aydınlatma arızası veya direk hasarı tespit edildi. Aydınlatma bakım ekiplerinin müdahalesi talep edilmektedir.',
    tags: ['sokak_lambasi', 'aydinlatma_arizasi', 'karanlik_sokak'],
    prompts: [
      'a broken or leaning metal street lamp light pole on a city sidewalk',
      'a dark city street at night with broken unlit street lamps'
    ]
  },
  {
    categoryCode: 'FIRE_STUBBLE',
    categoryName: 'Anız Yangını ve Arazi Yangın Riskleri',
    departmentName: 'İtfaiye / AKOM',
    shortLabel: 'Yangın / Duman',
    priority: 'CRITICAL',
    suggestedTitle: 'Acil Yangın / Anız ve Yoğun Duman İhbarı',
    suggestedDescription: 'Görüntü işleme analizine göre alev ve yoğun duman tespit edildi. İtfaiye ve AKOM ekiplerinin acil müdahalesi gerekmektedir.',
    tags: ['yangin_tespiti', 'yogun_duman', 'acil_itfaiye'],
    prompts: [
      'fire flames and thick dark smoke burning in a dry field or outdoors',
      'burning garbage or brush fire with bright orange flames and smoke'
    ]
  },
  {
    categoryCode: 'PARK_DAMAGE',
    categoryName: 'Park, Çocuk Oyun Grubu ve Bank Hasarı',
    departmentName: 'Park ve Bahçeler',
    shortLabel: 'Park / Yeşil Alan',
    priority: 'NORMAL',
    suggestedTitle: 'Park Donatısı / Bank veya Ağaç Hasarı',
    suggestedDescription: 'Görüntü işleme analizine göre park alanında hasarlı bank, oyun grubu veya devrilmiş ağaç dalı tespit edildi. Park ve Bahçeler Müdürlüğünün onarımı talep edilmektedir.',
    tags: ['park_hasari', 'kirik_bank', 'agac_bakimi'],
    prompts: [
      'a broken wooden park bench or damaged children playground equipment in a park',
      'a fallen broken tree branch or damaged trees in a public green park'
    ]
  },
  {
    categoryCode: 'ANIMALS',
    categoryName: 'Sokak Hayvanları Bakım ve Barınak Talebi',
    departmentName: 'Veteriner İşleri',
    shortLabel: 'Sokak Hayvanı',
    priority: 'NORMAL',
    suggestedTitle: 'Sokak Hayvanı Bakım / Rehabilitasyon Talebi',
    suggestedDescription: 'Görüntü işleme analizine göre sokak hayvanı tespit edildi. Veteriner İşleri ekiplerinin kontrol, besleme veya bakım desteği talep edilmektedir.',
    tags: ['sokak_hayvani', 'veteriner_bakim', 'hayvan_destegi'],
    prompts: [
      'a stray dog standing or lying on a city street or sidewalk',
      'a stray cat or injured animal outdoors on urban pavement'
    ]
  },
  {
    categoryCode: 'TRANSPORT',
    categoryName: 'Toplu Taşıma, Otobüs ve Durak Şikayeti',
    departmentName: 'Ulaşım',
    shortLabel: 'Ulaşım / Durak',
    priority: 'NORMAL',
    suggestedTitle: 'Otobüs Durağı / Trafik Levhası veya Ulaşım Sorunu',
    suggestedDescription: 'Görüntü işleme analizine göre toplu taşıma durağı, trafik levhası veya ulaşım altyapısıyla ilgili sorun tespit edildi. Ulaşım Dairesine yönlendirilmiştir.',
    tags: ['otobus_duragi', 'trafik_levhasi', 'toplu_tasima'],
    prompts: [
      'a city public bus or damaged bus stop shelter on a street',
      'a bent damaged road traffic sign or broken traffic light signal'
    ]
  },
  {
    categoryCode: 'ZABITA',
    categoryName: 'Esnaf Denetimi, Kaldırım İşgali ve Zabıta',
    departmentName: 'Zabıta',
    shortLabel: 'Zabıta / İşgal',
    priority: 'NORMAL',
    suggestedTitle: 'Kaldırım İşgali / Seyyar Tezgah Denetim Talebi',
    suggestedDescription: 'Görüntü işleme analizine göre yaya kaldırımında işgal veya denetim gerektiren satış/malzeme yerleşimi tespit edildi. Zabıta ekiplerinin denetimi talep edilmektedir.',
    tags: ['kaldirim_isgali', 'esnaf_denetimi', 'zabita'],
    prompts: [
      'street market stalls, crates, or shop goods blocking a pedestrian sidewalk',
      'outdoor cafe tables and chairs occupying a narrow city walkway'
    ]
  },
  {
    categoryCode: 'UNRELATED',
    categoryName: 'Belediye Sorunu Tespit Edilemedi',
    departmentName: 'Manuel Seçim Gerekli',
    shortLabel: 'Alakasız / Belirsiz Görsel',
    priority: 'LOW',
    suggestedTitle: '',
    suggestedDescription: '',
    tags: ['alakasiz_gorsel', 'manuel_dogrulama'],
    isUnrelated: true,
    prompts: [
      'a close-up selfie portrait of a person smiling indoors',
      'a plate of food, coffee cup, or indoor living room furniture',
      'a computer screenshot of text, document, or blank white background'
    ]
  }
];

/**
 * CLIP pipeline için düzleştirilmiş tüm prompt listesini ve prompt -> kategori haritasını döner.
 */
export function buildClipPromptList() {
  const prompts = [];
  const promptToCategory = {};

  for (const item of CIVIC_VISION_TAXONOMY) {
    for (const prompt of item.prompts) {
      prompts.push(prompt);
      promptToCategory[prompt] = item.categoryCode;
    }
  }

  return { prompts, promptToCategory };
}

export function getTaxonomyByCode(code) {
  return CIVIC_VISION_TAXONOMY.find((item) => item.categoryCode === code) || null;
}
