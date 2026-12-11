/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  WEDDING CONFIGURATION — the single place to edit everything about the event.
 * ─────────────────────────────────────────────────────────────────────────────
 *  • Names   → couple.groom / couple.bride            (TODO: replace placeholders)
 *  • Time    → event.time  ('HH:mm', 24-hour)          (TODO: set once confirmed)
 *  • Date    → event.date  (ISO 'YYYY-MM-DD')
 *  • Venue   → venue.*
 *  • Photos  → media.hero / media.gallery   (files live in /public/assets/photos)
 *  • Video   → media.film                   (files live in /public/assets/video)
 *  • Music   → music.src                    (files live in /public/assets/music)
 */

export interface Bilingual {
  en: string;
  ar: string;
}

export interface Photo {
  /** path without extension — .webp and .jpg variants are expected */
  src: string;
  alt: Bilingual;
  caption?: Bilingual;
  /** intrinsic size, used to reserve layout space */
  width: number;
  height: number;
  /** gallery layout hint */
  span?: 'tall' | 'wide' | 'normal';
}

export const WEDDING = {
  couple: {
    // ── TODO: replace these placeholders with the real names ──────────────
    groom: { en: 'Ali', ar: 'علي' } as Bilingual,
    bride: { en: 'Asmaa', ar: 'اسماء' } as Bilingual,
  },

  event: {
    title: { en: 'Our Wedding', ar: 'ليلة العمر' } as Bilingual,
    /** ISO date — Friday, December 25, 2026 */
    date: '2026-12-25',
    /**
     * ── TODO: set the ceremony time as 'HH:mm' (24-hour), e.g. '19:30'.
     * Leave as '' until confirmed: the countdown then targets midnight at the
     * start of the wedding day and the time row is hidden in the details card.
     */
    time: '' as string,
    /** Timezone of the venue. Egypt (Africa/Cairo) is UTC+2 in December. */
    timezoneOffset: '+02:00',
    dayName: { en: 'Friday', ar: 'الجمعة' } as Bilingual,
    dateLong: { en: 'December 25, 2026', ar: '٢٥ ديسمبر ٢٠٢٦' } as Bilingual,
    dateFull: { en: 'Friday, December 25, 2026', ar: 'الجمعة، ٢٥ ديسمبر ٢٠٢٦' } as Bilingual,
  },

  venue: {
    name: { en: 'Garden Elnoras', ar: 'جاردن النوراس' } as Bilingual,
    city: { en: 'Port Said, Egypt', ar: 'بورسعيد، مصر' } as Bilingual,
    mapsUrl: 'https://maps.app.goo.gl/R9jJ4aX618Gpe5Ki9',
    /** Embedded map (no API key needed). Set showEmbeddedMap to false to hide it. */
    mapEmbedUrl: 'https://www.google.com/maps?q=31.2710586,32.3119387&z=16&output=embed',
    showEmbeddedMap: true as boolean,
  },

  media: {
    hero: {
      /** used on wide screens */
      landscape: '/assets/photos/hero-landscape',
      /** used on phones / portrait screens */
      portrait: '/assets/photos/hero-portrait',
      alt: { en: 'The bride and groom', ar: 'العروسان' } as Bilingual,
    },
    gallery: [
      {
        src: '/assets/photos/hero-portrait',
        alt: { en: 'Face to face, holding the bouquet', ar: 'وجهاً لوجه مع باقة الورد' },
        caption: { en: 'The first look', ar: 'النظرة الأولى' },
        width: 853,
        height: 1280,
        span: 'tall',
      },
      {
        src: '/assets/photos/hero-landscape',
        alt: { en: 'Seated together on the stairs', ar: 'معاً على الدرج' },
        caption: { en: 'Together', ar: 'معاً' },
        width: 1600,
        height: 1066,
        span: 'wide',
      },
      {
        src: '/assets/photos/memory-01',
        alt: { en: 'A smile shared', ar: 'ابتسامة مشتركة' },
        caption: { en: 'Little moments', ar: 'لحظات صغيرة' },
        width: 828,
        height: 1472,
        span: 'normal',
      },
      {
        src: '/assets/photos/memory-02',
        alt: { en: 'Close together', ar: 'قريبان من بعض' },
        caption: { en: 'Always close', ar: 'دائماً قريبان' },
        width: 960,
        height: 1280,
        span: 'normal',
      },
      {
        src: '/assets/photos/memory-03',
        alt: { en: 'A quiet afternoon', ar: 'ظهيرة هادئة' },
        caption: { en: 'Everyday love', ar: 'حب كل يوم' },
        width: 828,
        height: 1472,
        span: 'normal',
      },
      {
        src: '/assets/photos/memory-04',
        alt: { en: 'Side by side', ar: 'جنباً إلى جنب' },
        caption: { en: 'Side by side', ar: 'جنباً إلى جنب' },
        width: 828,
        height: 1472,
        span: 'normal',
      },
    ] as Photo[],
    film: {
      src: '/assets/video/our-film.mp4',
      poster: '/assets/video/our-film-poster',
      width: 1920,
      height: 1080,
    },
  },

  music: {
    /** Drop your own licensed track in /public/assets/music and point to it here. */
    src: '/assets/music/heartwarming.mp3',
    title: 'Heartwarming',
    /** Attribution required by the CC BY 4.0 license of the bundled track. */
    credit: 'Music: "Heartwarming" by Kevin MacLeod (incompetech.com), CC BY 4.0',
    creditUrl: 'https://incompetech.com',
    /** Start the music when the guest taps "Open the Invitation" (a user gesture). */
    startOnOpen: true as boolean,
    volume: 0.55,
  },

  intro: {
    enabled: true as boolean,
  },

  copy: {
    kicker: { en: 'Our Wedding', ar: 'ليلة العمر' } as Bilingual,
    headline: { en: 'Two Hearts. One Story. Forever.', ar: 'قلبان، حكاية واحدة، وعمر من الحب.' } as Bilingual,
    lead: {
      en: 'We joyfully invite you to celebrate the beginning of our forever.',
      ar: 'بكل الحب والسعادة، ندعوكم لمشاركتنا أجمل لحظات العمر وبداية حكايتنا معاً.',
    } as Bilingual,
    invitationIntro: { en: 'Together with their families,', ar: 'بكل الحب والسعادة، يتشرف' } as Bilingual,
    invitationBody: {
      en: 'request the pleasure of your company as they celebrate their wedding.',
      ar: 'بدعوتكم لمشاركتهم فرحتهم في ليلة العمر.',
    } as Bilingual,
    countdownTitle: { en: 'Counting the Moments', ar: 'في انتظار اللحظة' } as Bilingual,
    countdownDone: { en: 'The day is here. Tonight we celebrate!', ar: 'اليوم هو ليلة العمر، الليلة نحتفل!' } as Bilingual,
    galleryTitle: { en: 'Our Memories', ar: 'ذكرياتنا' } as Bilingual,
    gallerySub: { en: 'A few of the moments that brought us here.', ar: 'بعض اللحظات التي أوصلتنا إلى هنا.' } as Bilingual,
    filmTitle: { en: 'Our Film', ar: 'فيلمنا' } as Bilingual,
    filmSub: { en: 'A little piece of us, in motion.', ar: 'قطعة صغيرة منّا، بالحركة.' } as Bilingual,
    interlude: { en: 'And so, the story begins.', ar: 'وهكذا تبدأ الحكاية.' } as Bilingual,
    detailsTitle: { en: 'Wedding Details', ar: 'تفاصيل الحفل' } as Bilingual,
    detailsSub: { en: 'Everything you need to join us.', ar: 'كل ما تحتاجه لتكون معنا.' } as Bilingual,
    directions: { en: 'Get Directions', ar: 'احصل على الاتجاهات' } as Bilingual,
    timeLabel: { en: 'Time', ar: 'الموعد' } as Bilingual,
    dayLabel: { en: 'Day', ar: 'اليوم' } as Bilingual,
    dateLabel: { en: 'Date', ar: 'التاريخ' } as Bilingual,
    venueLabel: { en: 'Venue', ar: 'المكان' } as Bilingual,
    closingTitle: { en: 'Your presence is our greatest gift.', ar: 'حضوركم هو أجمل هدية.' } as Bilingual,
    closingBody: {
      en: 'We cannot wait to share this night with the people we love most. Come celebrate with us.',
      ar: 'بانتظاركم بفارغ الصبر لنشارك هذه الليلة مع أغلى الناس. تعالوا نحتفل معاً.',
    } as Bilingual,
    withLove: { en: 'With love,', ar: 'مع كل الحب،' } as Bilingual,
    openInvitation: { en: 'Open the Invitation', ar: 'افتح الدعوة' } as Bilingual,
    enterQuietly: { en: 'Enter without music', ar: 'الدخول بدون موسيقى' } as Bilingual,
    skip: { en: 'Skip', ar: 'تخطي' } as Bilingual,
    scroll: { en: 'Scroll', ar: 'مرّر' } as Bilingual,
    musicOn: { en: 'Pause music', ar: 'إيقاف الموسيقى' } as Bilingual,
    musicOff: { en: 'Play music', ar: 'تشغيل الموسيقى' } as Bilingual,
    backToTop: { en: 'Back to top', ar: 'العودة للأعلى' } as Bilingual,
    labels: {
      days: { en: 'Days', ar: 'يوم' } as Bilingual,
      hours: { en: 'Hours', ar: 'ساعة' } as Bilingual,
      minutes: { en: 'Minutes', ar: 'دقيقة' } as Bilingual,
      seconds: { en: 'Seconds', ar: 'ثانية' } as Bilingual,
    },
  },
} as const;

export type WeddingConfig = typeof WEDDING;

/** Exact moment of the wedding as a Date, built from the config. */
export function weddingDateTime(): Date {
  const time = WEDDING.event.time || '00:00';
  return new Date(`${WEDDING.event.date}T${time}:00${WEDDING.event.timezoneOffset}`);
}

/** Formats the configured time (if set) for display, e.g. "7:30 PM" / "٧:٣٠ مساءً". */
export function formattedTime(): Bilingual | null {
  if (!WEDDING.event.time) return null;
  const [h, m] = WEDDING.event.time.split(':').map(Number);
  const suffixEn = h >= 12 ? 'PM' : 'AM';
  const suffixAr = h >= 12 ? 'مساءً' : 'صباحاً';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  const mm = m.toString().padStart(2, '0');
  const en = `${h12}:${mm} ${suffixEn}`;
  const ar = `${toArabicDigits(`${h12}:${mm}`)} ${suffixAr}`;
  return { en, ar };
}

export function toArabicDigits(value: string | number): string {
  const digits = '٠١٢٣٤٥٦٧٨٩';
  return String(value).replace(/\d/g, (d) => digits[Number(d)]);
}
