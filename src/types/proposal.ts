export type ProposalPresetId = 'classic' | 'roman_urdu' | 'marry_me' | 'valentine';

export const DEFAULT_YOUTUBE_ID = 'YlutQsV0WWs';

export function extractYouTubeId(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return '';
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  try {
    const url = new URL(trimmed);
    const vParam = url.searchParams.get('v');
    if (vParam && /^[a-zA-Z0-9_-]{11}$/.test(vParam)) return vParam;
    if (url.hostname === 'youtu.be') {
      const id = url.pathname.replace(/^\//, '').split('/')[0];
      if (/^[a-zA-Z0-9_-]{11}$/.test(id)) return id;
    }
    const parts = url.pathname.split('/').filter(Boolean);
    const embedIdx = parts.findIndex((p) => p === 'embed' || p === 'shorts');
    if (embedIdx !== -1 && parts[embedIdx + 1]) {
      return parts[embedIdx + 1].slice(0, 11);
    }
  } catch {
    // Fallback regex for partial URLs
    const match = trimmed.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([a-zA-Z0-9_-]{11})/);
    if (match?.[1]) return match[1];
  }
  return '';
}

export interface ProposalConfig {
  preset: ProposalPresetId;
  recipientName: string;
  senderName: string;
  letterTitle: string;
  loveNote: string;
  reasons: [string, string, string];
  questionHeadline: string;
  questionSubtext: string;
  yesLabel: string;
  noLabels: string[];
  yesResponseTitle: string;
  yesResponseNote: string;
  youtubeId: string;
}

export const PROPOSAL_PRESETS: Record<
  ProposalPresetId,
  { label: string; config: ProposalConfig }
> = {
  classic: {
    label: 'Be Mine (English)',
    config: {
      preset: 'classic',
      recipientName: 'My Love',
      senderName: 'Yours Always',
      letterTitle: 'Every quiet moment led me right to you',
      loveNote:
        'Before I met you, ordinary days just passed by. Now every small conversation, every laugh we share, and every glance feels like my favorite place to stay. I wanted to ask you this properly, in a way you can always keep.',
      reasons: [
        'Your laugh turns the heaviest days into something light and effortless.',
        'With you, even silence feels warm, safe, and completely understood.',
        'Every future I picture only feels right when you are standing beside me.',
      ],
      questionHeadline: 'Will you be mine forever?',
      questionSubtext: 'Say yes, and let me spend every tomorrow making you smile.',
      yesLabel: 'Yes, Forever',
      noLabels: [
        'No',
        'Wait, are you sure?',
        'Think one more time',
        'Really? Look at the ring',
        'Wrong button, try left',
        'My heart is waiting',
      ],
      yesResponseTitle: 'She Said Yes',
      yesResponseNote:
        'I promise to choose you on easy days, stand beside you on hard ones, and never stop giving you reasons to smile.',
      youtubeId: DEFAULT_YOUTUBE_ID,
    },
  },
  roman_urdu: {
    label: 'Roman Urdu Romance',
    config: {
      preset: 'roman_urdu',
      recipientName: 'Meri Jaan',
      senderName: 'Tumhara Hamesha',
      letterTitle: 'Tumhare bina har din adhoora sa lagta hai',
      loveNote:
        'Jab se tum meri zindagi mein aayi ho, har chhoti si baat bhi khaas lagne lagi hai. Tumhari ek muskurahat mera poora din bana deti hai. Aaj dil ki baat seedha tumse kehna chahta hoon.',
      reasons: [
        'Tumhari hansi sun kar meri saari thakan aur tension gayab ho jaati hai.',
        'Tumhare saath waqt kaise guzar jaata hai, kabhi pata hi nahi chalta.',
        'Har khwab, har dua aur har aane wale kal mein sirf tumhara saath chahiye.',
      ],
      questionHeadline: 'Kya tum hamesha ke liye meri banogi?',
      questionSubtext: 'Ek haan keh do, aur meri poori duniya roshan ho jaaye.',
      yesLabel: 'Haan, Hamesha!',
      noLabels: [
        'Nahi',
        'Ek baar phir soch lo?',
        'Itni jaldi mana mat karo',
        'Dil toot jayega mera',
        'Galat button daba rahi ho',
        'Seedha Haan pe click karo na',
      ],
      yesResponseTitle: 'Ab Hum Hamesha Saath Hain',
      yesResponseNote:
        'Wada hai, har khushi aur har mushkil mein tumhara haath kabhi nahi chhodunga. Hamesha sirf tumhara.',
      youtubeId: DEFAULT_YOUTUBE_ID,
    },
  },
  marry_me: {
    label: 'Marry Me',
    config: {
      preset: 'marry_me',
      recipientName: 'My Forever',
      senderName: 'With All My Heart',
      letterTitle: 'I found the person I want to grow old with',
      loveNote:
        'Loving you has been the easiest and truest decision of my life. Through every season, you have been my calm, my best friend, and my home. I do not just want this chapter with you—I want the whole book.',
      reasons: [
        'You make ordinary Sunday mornings feel like a lifetime celebration.',
        'You know my flaws and still love me with patience and grace.',
        'There is no version of my future where I am not holding your hand.',
      ],
      questionHeadline: 'Will you marry me?',
      questionSubtext: 'Give me the honor of calling you mine for the rest of our lives.',
      yesLabel: 'Yes, I Will',
      noLabels: [
        'No',
        'Wait—look closer!',
        'Are you really sure?',
        'The ring is waiting',
        'Pretty please?',
        'Nice try, click Yes!',
      ],
      yesResponseTitle: 'Forever Begins Today',
      yesResponseNote:
        'Thank you for saying yes to a lifetime of late-night talks, shared dreams, and endless love.',
      youtubeId: DEFAULT_YOUTUBE_ID,
    },
  },
  valentine: {
    label: 'Special Date Ask',
    config: {
      preset: 'valentine',
      recipientName: 'Cutie',
      senderName: 'Your Secret Admirer',
      letterTitle: 'A little invitation made just for you',
      loveNote:
        'I tried thinking of a normal text to send, then realized you deserve something a little sweeter than just a message. Clear your evening—I have flowers, your favorite food, and all my attention waiting for you.',
      reasons: [
        'You are effortlessly the favorite part of my week, every week.',
        'No one else makes me smile at my phone the way you do.',
        'Because good memories are always better when we make them together.',
      ],
      questionHeadline: 'Will you go out with me?',
      questionSubtext: 'Just say yes and leave the rest of the planning to me.',
      yesLabel: 'Yes, Pick Me Up!',
      noLabels: [
        'No',
        'Wait, why?',
        'Think of the dessert!',
        'Don’t break my heart',
        'Oops, button slipped',
        'Just tap Yes already',
      ],
      yesResponseTitle: 'It Is A Date',
      yesResponseNote:
        'Consider your evening officially booked. Dress up, bring your smile, and leave everything else to me.',
      youtubeId: DEFAULT_YOUTUBE_ID,
    },
  },
};

export const PROPOSAL_IMAGES = {
  envelope: '/src/assets/images/proposal_wax_envelope_1796134961246.jpg',
  bouquet: '/src/assets/images/proposal_rose_bouquet_1796134961292.jpg',
  ring: '/src/assets/images/proposal_promise_ring_1796134962158.jpg',
  celebration: '/src/assets/images/proposal_starry_celebration_1796134962983.jpg',
} as const;
