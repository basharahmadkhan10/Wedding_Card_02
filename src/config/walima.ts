export interface WalimaConfig {
  brideName: string;
  brideNameUrdu: string;
  groomName: string;
  groomNameUrdu: string;
  monogramLeft: string;
  monogramRight: string;
  hostSignOffEn: string;
  hostSignOffUr: string;
  gregorianDateDisplayEn: string;
  gregorianDateDisplayUr: string;
  isoDate: string; // YYYY-MM-DD
  year: number;
  monthIndex: number; // 0-indexed (March = 2)
  dayOfMonth: number;
  hijriDateEn: string;
  hijriDateUr: string;
  ceremonyTimeEn: string;
  ceremonyTimeUr: string;
  dinnerTimeEn: string;
  dinnerTimeUr: string;
  startTime24: string; // HH:mm
  endTime24: string; // HH:mm
  timezone: string;
  dressCodeEn: string;
  dressCodeUr: string;
  venueNameEn: string;
  venueAddressEn: string;
  venueNameUr: string;
  venueAddressUr: string;
  googleMapsUrl: string;
  latitude: number;
  longitude: number;
  nasheedAudioPath: string;
  coupleImageWebp: string;
  coupleImageJpg: string;
  initialBlessings: number;
}

/**
 * Central Walima Invitation Configuration.
 * Bride (Rumana) & Groom (Zakaullah) — hosted at Garv Hotel and Resort, Gaya, Bihar.
 */
export const WALIMA_CONFIG: WalimaConfig = {
  brideName: 'Rumana',
  brideNameUrdu: 'رومانہ',
  groomName: 'Zakaullah',
  groomNameUrdu: 'ذکا اللہ',
  monogramLeft: 'R',
  monogramRight: 'Z',
  hostSignOffEn: 'Warmly Hosted by Khan Family',
  hostSignOffUr: 'منجانب: خان فیملی',
  gregorianDateDisplayEn: 'Wednesday, March 31, 2027',
  gregorianDateDisplayUr: 'بدھ، 31 مارچ 2027ء',
  isoDate: '2027-03-31',
  year: 2027,
  monthIndex: 2, // March (0-indexed)
  dayOfMonth: 31,
  hijriDateEn: '23 Shawwal 1448 AH',
  hijriDateUr: '23 شوال المکرم 1448ھ',
  ceremonyTimeEn: '07:00 PM Onwards',
  ceremonyTimeUr: 'شام 7:00 بجے',
  dinnerTimeEn: 'Dinner Served at 07:30 PM',
  dinnerTimeUr: 'طعامِ ولیمہ: شام 7:30 بجے',
  startTime24: '19:00',
  endTime24: '23:00',
  timezone: 'Asia/Kolkata',
  dressCodeEn: 'Royal Festive / Modest Formal',
  dressCodeUr: 'شاہی روایتی و مہذب لباس',
  venueNameEn: 'Garv Hotel and Resort',
  venueAddressEn: 'Near Bisar Talab, Gaya, Bihar',
  venueNameUr: 'گرو ہوٹل اینڈ ریزورٹ',
  venueAddressUr: 'بسر تالاب کے قریب، گیا، بہار',
  googleMapsUrl:
    'https://www.google.co.in/maps/place/Garv+hotel+and+resort/@24.7885484,84.9990578,17z/data=!4m13!1m2!2m1!1sGarv+hotel+near+bisar+talab+gaya!3m9!1s0x39f32b006ce5ffe1:0x72ea5913ad873d74!5m2!4m1!1i2!8m2!3d24.7885763!4d85.0018872!15sCiBHYXJ2IGhvdGVsIG5lYXIgYmlzYXIgdGFsYWIgZ2F5YVoiIiBnYXJ2IGhvdGVsIG5lYXIgYmlzYXIgdGFsYWIgZ2F5YZIBDHJlc29ydF9ob3RlbJoBJENoZERTVWhOTUc5blMwVkpRMEZuU1VSUWNXUkxabDluUlJBQuABAPoBBAgAED4!16s%2Fg%2F11wmmqzn6f?entry=ttu&g_ep=EgoyMDI2MTIxNC4wIKXMDSoASAFQAw%3D%3D',
  latitude: 24.7885763,
  longitude: 85.0018872,
  nasheedAudioPath: '/audio/nasheed.m4a',
  coupleImageWebp: '/images/couple-illustration.webp',
  coupleImageJpg: '/images/couple-illustration.jpg',
  initialBlessings: 100,
};
