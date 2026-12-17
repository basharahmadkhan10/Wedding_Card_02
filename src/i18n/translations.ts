export type Language = 'en' | 'ur';

export interface TranslationCopy {
  langToggleLabel: string;
  preloader: {
    salamArabic: string;
    greetings: string[];
    subline: string;
  };
  envelope: {
    invitedWithFamily: string;
    walimaInvitation: string;
    tapSealHint: string;
    openSealBtn: string;
    unfoldingTitle: string;
    unfoldingSubtitle: string;
    dateLabel: string;
    timeLabel: string;
    enterFullCard: string;
  };
  storyBar: {
    playingStory: string;
    pausedStory: string;
    storyComplete: string;
    resume: string;
    pause: string;
    restart: string;
    waitingForTap: string;
    checkpoints: {
      quran: string;
      saveDate: string;
      calendar: string;
      rsvp: string;
    };
  };
  audio: {
    playNasheed: string;
    pauseNasheed: string;
    ambientMode: string;
  };
  hero: {
    bismillah: string;
    bismillahTranslation: string;
    walimaBadge: string;
    togetherForever: string;
    rotate3dHint: string;
    scrollHint: string;
  };
  quran: {
    chapterLabel: string;
    verseArabic: string;
    verseReference: string;
    verseTranslation: string;
    duaPrompt: string;
    sayAmeenBtn: string;
    ameenSaidBtn: string;
    blessingCountLabel: string;
    ameenToast: string;
  };
  saveDate: {
    sectionTitle: string;
    monthYear: string;
    tapToReveal: string;
    revealedSub: string;
    walimaDayBadge: string;
    weekdays: string[];
  };
  events: {
    sectionTitle: string;
    ceremonyTitle: string;
    ceremonySubtitle: string;
    gregorianLabel: string;
    hijriLabel: string;
    timeLabel: string;
    dinnerLabel: string;
    dressCodeLabel: string;
    hostedByLabel: string;
  };
  venue: {
    sectionTitle: string;
    venueSubtitle: string;
    openMapsBtn: string;
    coordinatesLabel: string;
    directionsHint: string;
  };
  calendar: {
    sectionTitle: string;
    subtitle: string;
    eventTitlePrefix: string;
    googleCalendarBtn: string;
    appleIcsBtn: string;
    savedFeedback: string;
    modalTitle: string;
  };
  rsvp: {
    sectionTitle: string;
    subtitle: string;
    namePlaceholder: string;
    duaLabel: string;
    presetDuas: string[];
    submitBtn: string;
    submittingBtn: string;
    submittedBtn: string;
    totalAcceptedLabel: string;
    recentGuestsTitle: string;
    prevPage: string;
    nextPage: string;
    pageSummary: string;
    nameRequired: string;
    errorGeneric: string;
  };
  footer: {
    shareTeaserLink: string;
    duaClosing: string;
  };
  share: {
    pageTitle: string;
    pageSubtitle: string;
    backToInvite: string;
    teaserNote: string;
    sharePdfWhatsappBtn: string;
    downloadPdfBtn: string;
    sendLinkWhatsappBtn: string;
    downloadPngBtn: string;
    copyCaptionBtn: string;
    copiedFeedback: string;
    generatingPdf: string;
    cardHeader: string;
    cardSubtitle: string;
    cardCta: string;
    cardTeaserLine: string;
    defaultWhatsappCaption: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationCopy> = {
  en: {
    langToggleLabel: 'اردو',
    preloader: {
      salamArabic: 'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللّٰهِ وَبَرَكَاتُهُ',
      greetings: [
        'In the name of Allah, the Most Merciful',
        'A Royal Celebration of Love & Sunnah',
        'Preparing your Walima Ceremony Invitation...',
        'Welcome to a blessed evening of togetherness',
      ],
      subline: 'Walima Ceremony • Please keep your sound gentle',
    },
    envelope: {
      invitedWithFamily: 'You are Invited with Family',
      walimaInvitation: 'Walima Invitation',
      tapSealHint: 'Tap the royal wax seal to unseal & start Nasheed',
      openSealBtn: 'Unseal Invitation',
      unfoldingTitle: 'Bismillah-ir-Rahman-ir-Rahim',
      unfoldingSubtitle: 'With heartfelt joy, we welcome you to our Walima',
      dateLabel: 'Date',
      timeLabel: 'Walima',
      enterFullCard: 'Entering Ceremony Experience...',
    },
    storyBar: {
      playingStory: 'Guided Story Playing',
      pausedStory: 'Story Paused',
      storyComplete: 'Reached RSVP',
      resume: 'Play Story',
      pause: 'Pause',
      restart: 'Replay',
      waitingForTap: 'Tap highlighted action to continue',
      checkpoints: {
        quran: 'Say Ameen',
        saveDate: 'Reveal Date',
        calendar: 'Save Calendar',
        rsvp: 'Accept Invite',
      },
    },
    audio: {
      playNasheed: 'Play Nasheed',
      pauseNasheed: 'Pause Nasheed',
      ambientMode: 'Ambient Chimes',
    },
    hero: {
      bismillah: 'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِیْمِ',
      bismillahTranslation: 'In the Name of Allah, the Most Gracious, the Most Merciful',
      walimaBadge: 'Royal Walima Ceremony',
      togetherForever: 'Two Souls • One Blessed Sunnah',
      rotate3dHint: 'Drag 360° to rotate glass centerpiece',
      scrollHint: 'Guided story glides smoothly below',
    },
    quran: {
      chapterLabel: 'Quranic Blessing',
      verseArabic:
        'وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً',
      verseReference: 'Surah Ar-Rum • 30:21',
      verseTranslation:
        '“And of His signs is that He created for you from yourselves mates that you may find tranquility in them; and He placed between you affection and mercy.”',
      duaPrompt:
        'Join your hearts in a prayer for barakah, harmony, and lifelong serenity for the couple.',
      sayAmeenBtn: 'Say Ameen • Send Blessings',
      ameenSaidBtn: 'Ameen • Blessing Sent',
      blessingCountLabel: 'Ameen & Blessings Offered',
      ameenToast: 'JazakAllahu Khayran! Your Ameen has been recorded.',
    },
    saveDate: {
      sectionTitle: 'Save the Date',
      monthYear: 'March 2027 • Shawwal 1448 AH',
      tapToReveal: 'Tap Gold Seal to Unveil',
      revealedSub: 'Reveal Walima date & Hijri calendar',
      walimaDayBadge: 'Walima Evening',
      weekdays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    },
    events: {
      sectionTitle: 'The Walima Ceremony',
      ceremonyTitle: 'Walima Reception',
      ceremonySubtitle: 'An intimate evening of Sunnah, gratitude, and hospitality',
      gregorianLabel: 'Date',
      hijriLabel: 'Islamic Date',
      timeLabel: 'Ceremony Time',
      dinnerLabel: 'Dinner Hospitality',
      dressCodeLabel: 'Attire',
      hostedByLabel: 'With Warm Regards',
    },
    venue: {
      sectionTitle: 'Venue & Directions',
      venueSubtitle: 'Tap below for turn-by-turn GPS navigation to the banquet hall',
      openMapsBtn: 'Open in Google Maps',
      coordinatesLabel: 'Coordinates',
      directionsHint: 'Works seamlessly on iOS Apple/Google Maps & Android',
    },
    calendar: {
      sectionTitle: 'Save to Calendar',
      subtitle: 'Add a gentle reminder so you never miss the Walima celebration',
      eventTitlePrefix: 'Walima Ceremony',
      googleCalendarBtn: 'Add to Google Calendar',
      appleIcsBtn: 'Download .ICS (Apple / Outlook)',
      savedFeedback: 'Calendar reminder ready!',
      modalTitle: 'Walima Ceremony Reminder',
    },
    rsvp: {
      sectionTitle: 'Accept Invitation',
      subtitle: 'Kindly share your name and select a heartfelt Dua for the couple',
      namePlaceholder: 'Your Name / Family Name (e.g. Tariq Family)',
      duaLabel: 'Choose a Blessed Dua',
      presetDuas: [
        'BarakAllahu lakuma wa baraka alaykuma wa jama’a baynakuma fi khayr',
        'May Allah fill your home with Sakoon, Rahmah & endless Barakah',
        'Mubarak! Wishing you a lifetime of faith, love & togetherness',
        'May Allah protect your bond and bless every step ahead, Ameen',
      ],
      submitBtn: 'Accept Invitation & Send Dua',
      submittingBtn: 'Recording Acceptance...',
      submittedBtn: 'Invitation Accepted • JazakAllah',
      totalAcceptedLabel: 'Honored Guests Accepted',
      recentGuestsTitle: 'Recent Warm Blessings',
      prevPage: 'Prev',
      nextPage: 'Next',
      pageSummary: 'Showing 3 latest wishes per page',
      nameRequired: 'Please enter your name or family name.',
      errorGeneric: 'Unable to save right now. Please try again.',
    },
    footer: {
      shareTeaserLink: 'Host Studio: Share WhatsApp Teaser PDF',
      duaClosing: 'رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ',
    },
    share: {
      pageTitle: 'WhatsApp Teaser Invitation Studio',
      pageSubtitle:
        'Generate a royal crimson & rose-gold clickable PDF teaser card. Date, timing, and venue stay hidden so guests open your live invitation.',
      backToInvite: 'Back to Invitation',
      teaserNote:
        'Teaser Privacy Active: Date, Dinner Time & Venue are intentionally hidden on this card & caption to drive clicks to your live website.',
      sharePdfWhatsappBtn: 'Share PDF Card Directly to WhatsApp',
      downloadPdfBtn: 'Download Clickable PDF',
      sendLinkWhatsappBtn: 'Send Rich Link on WhatsApp',
      downloadPngBtn: 'Download PNG Image',
      copyCaptionBtn: 'Copy Caption + Link',
      copiedFeedback: 'Caption & link copied!',
      generatingPdf: 'Crafting Clickable PDF...',
      cardHeader: 'YOU ARE INVITED WITH FAMILY',
      cardSubtitle: 'Walima Ceremony',
      cardCta: 'Open Invitation, Timing & Venue →',
      cardTeaserLine: 'Tap below to reveal Date, Venue Map & Full Details',
      defaultWhatsappCaption:
        'Assalamu Alaikum! With the blessings of Allah, you are warmly invited with family to our Walima Ceremony. Tap the link below to reveal Date, Venue Map & Full Details:',
    },
  },
  ur: {
    langToggleLabel: 'EN',
    preloader: {
      salamArabic: 'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللّٰهِ وَبَرَكَاتُهُ',
      greetings: [
        'اللہ کے بابرکت نام سے جو نہایت مہربان رحم والا ہے',
        'سنتِ نبوی ﷺ اور محبت کی شاہی تقریب',
        'آپ کا دعوت نامہ ولیمہ تیار کیا جا رہا ہے...',
        'خوش آمدید — دعاؤں اور مسرتوں بھری شام',
      ],
      subline: 'تقریبِ ولیمہ • براہِ کرم انتظار فرمائیں',
    },
    envelope: {
      invitedWithFamily: 'مع اہلِ خانہ پُرخلوص دعوتِ شرکت',
      walimaInvitation: 'دعوتِ ولیمہ',
      tapSealHint: 'مہر پر کلک کریں — دعوت نامہ اور نشید شروع کریں',
      openSealBtn: 'دعوت نامہ کھولیں',
      unfoldingTitle: 'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِیْمِ',
      unfoldingSubtitle: 'دل کی گہرائیوں سے تقریبِ ولیمہ میں خوش آمدید',
      dateLabel: 'تاریخ',
      timeLabel: 'ولیمہ',
      enterFullCard: 'مکمل دعوت نامہ کھل رہا ہے...',
    },
    storyBar: {
      playingStory: 'خودکار سفر جاری ہے',
      pausedStory: 'سفر رُکا ہوا ہے',
      storyComplete: 'دعوت نامہ مکمل',
      resume: 'جاری رکھیں',
      pause: 'روکیں',
      restart: 'دوبارہ دیکھیں',
      waitingForTap: 'آگے بڑھنے کے لیے روشن بٹن دبائیں',
      checkpoints: {
        quran: 'آمین کہیں',
        saveDate: 'تاریخ دیکھیں',
        calendar: 'کیلنڈر محفوظ',
        rsvp: 'دعوت قبول کریں',
      },
    },
    audio: {
      playNasheed: 'نشید چلائیں',
      pauseNasheed: 'نشید روکیں',
      ambientMode: 'مدھم ساز',
    },
    hero: {
      bismillah: 'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِیْمِ',
      bismillahTranslation: 'شروع اللہ کے نام سے جو بڑا مہربان نہایت رحم والا ہے',
      walimaBadge: 'شاہی تقریبِ ولیمہ',
      togetherForever: 'دو روحیں • ایک بابرکت سنت',
      rotate3dHint: 'شیشے کا ماڈل 360° گھمانے کے لیے انگلی پھیریں',
      scrollHint: 'مبارک سفر نیچے جاری ہے',
    },
    quran: {
      chapterLabel: 'قرآنی دعا و برکت',
      verseArabic:
        'وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً',
      verseReference: 'سورۃ الروم • 30:21',
      verseTranslation:
        '”اور اس کی نشانیوں میں سے ہے کہ اس نے تمہارے لیے تمہاری ہی جنس سے جوڑے بنائے تاکہ تم ان سے سکون حاصل کرو اور تمہارے درمیان محبت اور رحمت پیدا فرمائی۔“',
      duaPrompt: 'دلہا اور دلہن کی خوشحال و بابرکت زندگی کے لیے آمین کہیں۔',
      sayAmeenBtn: 'آمین کہیں • دعائیں بھیجیں',
      ameenSaidBtn: 'آمین • دعا شامل ہو گئی',
      blessingCountLabel: 'مبارک آمین اور دعائیں',
      ameenToast: 'جزاک اللہ خیراً! آپ کی آمین محفوظ کر لی گئی ہے۔',
    },
    saveDate: {
      sectionTitle: 'مبارک تاریخ محفوظ کریں',
      monthYear: 'مارچ 2027ء • شوال المکرم 1448ھ',
      tapToReveal: 'تاریخ روشن کرنے کے لیے ٹیپ کریں',
      revealedSub: 'اس مبارک شام کو اپنے دل اور کیلنڈر میں محفوظ رکھیں',
      walimaDayBadge: 'شامِ ولیمہ',
      weekdays: ['اتوار', 'پیر', 'منگل', 'بدھ', 'جمعرات', 'جمعہ', 'ہفتہ'],
    },
    events: {
      sectionTitle: 'تقریبِ ولیمہ',
      ceremonyTitle: 'دعوتِ ولیمہ',
      ceremonySubtitle: 'سنتِ نبوی ﷺ، شکرگزاری اور محبت بھری ضیافت',
      gregorianLabel: 'عیسوی تاریخ',
      hijriLabel: 'ہجری تاریخ',
      timeLabel: 'وقتِ تقریب',
      dinnerLabel: 'طعامِ ولیمہ',
      dressCodeLabel: 'لباس',
      hostedByLabel: 'منجانب',
    },
    venue: {
      sectionTitle: 'مقامِ تقریب اور راستہ',
      venueSubtitle: 'گوگل میپس پر درست راستہ دیکھنے کے لیے نیچے کلک کریں',
      openMapsBtn: 'گوگل میپس میں کھولیں',
      coordinatesLabel: 'مقام کے نقاط',
      directionsHint: 'آئی فون اور اینڈرائیڈ دونوں پر فوری رہنمائی',
    },
    calendar: {
      sectionTitle: 'کیلنڈر میں محفوظ کریں',
      subtitle: 'تقریبِ ولیمہ کی یاد دہانی اپنے فون میں شامل کریں',
      eventTitlePrefix: 'تقریبِ ولیمہ',
      googleCalendarBtn: 'گوگل کیلنڈر میں شامل کریں',
      appleIcsBtn: 'کیلنڈر فائل (.ICS) ڈاؤن لوڈ کریں',
      savedFeedback: 'یاد دہانی تیار ہے!',
      modalTitle: 'تقریبِ ولیمہ کی یاد دہانی',
    },
    rsvp: {
      sectionTitle: 'دعوت قبول فرمائیں',
      subtitle: 'اپنا اسمِ گرامی درج کریں اور نئے جوڑے کے لیے دعا منتخب کریں',
      namePlaceholder: 'آپ کا نام / خاندان کا نام (مثلاً طارق فیملی)',
      duaLabel: 'مبارک دعا منتخب کریں',
      presetDuas: [
        'بارک اللہ لکما و بارک علیکما و جمع بینکما فی خیر',
        'اللہ آپ دونوں کے گھر کو سکون، رحمت اور برکتوں سے بھر دے',
        'دلی مبارکباد! دعا ہے کہ یہ رشتہ ایمان اور محبت سے سدا مہکتا رہے',
        'اللہ تعالیٰ آپ کے بندھن کی حفاظت فرمائے اور ہر قدم پر آسانی عطا کرے، آمین',
      ],
      submitBtn: 'دعوت قبول کریں اور دعا بھیجیں',
      submittingBtn: 'محفوظ کیا جا رہا ہے...',
      submittedBtn: 'دعوت قبول ہو گئی • جزاک اللہ',
      totalAcceptedLabel: 'معزز مہمانوں نے شرکت کی تصدیق کی',
      recentGuestsTitle: 'تازہ ترین مبارک دعائیں',
      prevPage: 'پچھلا',
      nextPage: 'اگلا',
      pageSummary: 'ہر صفحے پر 3 تازہ ترین دعائیں',
      nameRequired: 'براہِ کرم اپنا نام یا خاندان کا نام درج کریں۔',
      errorGeneric: 'اس وقت محفوظ نہ ہو سکا، دوبارہ کوشش کریں۔',
    },
    footer: {
      shareTeaserLink: 'میزبان اسٹوڈیو: واٹس ایپ ٹیزر پی ڈی ایف شیئر کریں',
      duaClosing: 'رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ',
    },
    share: {
      pageTitle: 'واٹس ایپ ٹیزر دعوت نامہ اسٹوڈیو',
      pageSubtitle:
        'کلک ایبل پی ڈی ایف ٹیزر کارڈ بنائیں۔ تاریخ، وقت اور مقام پوشیدہ رہیں گے تاکہ مہمان لنک کھول کر مکمل دعوت نامہ دیکھیں۔',
      backToInvite: 'دعوت نامے پر واپس جائیں',
      teaserNote:
        'ٹیزر رازداری فعال: مہمانوں کو ویب سائٹ کھولنے کی ترغیب دینے کے لیے کارڈ اور پیغام میں تاریخ اور پتہ جان بوجھ کر چھپایا گیا ہے۔',
      sharePdfWhatsappBtn: 'پی ڈی ایف کارڈ براہِ راست واٹس ایپ پر بھیجیں',
      downloadPdfBtn: 'کلک ایبل پی ڈی ایف ڈاؤن لوڈ کریں',
      sendLinkWhatsappBtn: 'واٹس ایپ پر خوبصورت لنک بھیجیں',
      downloadPngBtn: 'PNG تصویر ڈاؤن لوڈ کریں',
      copyCaptionBtn: 'پیغام اور لنک کاپی کریں',
      copiedFeedback: 'پیغام اور لنک کاپی ہو گیا!',
      generatingPdf: 'کلک ایبل پی ڈی ایف تیار ہو رہا ہے...',
      cardHeader: 'مع اہلِ خانہ پُرخلوص دعوتِ شرکت',
      cardSubtitle: 'تقریبِ ولیمہ',
      cardCta: 'دعوت نامہ، وقت اور مقام دیکھیں ←',
      cardTeaserLine: 'تاریخ، مقام کا نقشہ اور مکمل تفصیل جاننے کے لیے نیچے کلک کریں',
      defaultWhatsappCaption:
        'السلام علیکم! اللہ کے فضل و کرم سے آپ کو مع اہلِ خانہ ہماری تقریبِ ولیمہ میں شرکت کی پُرخلوص دعوت دی جاتی ہے۔ تاریخ، مقام اور مکمل تفصیل دیکھنے کے لیے نیچے لنک کھولیں:',
    },
  },
};
