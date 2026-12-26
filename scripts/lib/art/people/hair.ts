/** Coiffures et chapeaux, posés sur la tête nue. Lettres : h, H, l cheveux, ombre, lumière ; a, A, L chapeau ; w, W garniture. */
import type { Rows, View } from './body';

export type HairStyle = 'short' | 'spiky' | 'long' | 'bob' | 'bun' | 'ponytail' | 'curly' | 'braids' | 'wild' | 'slick' | 'bald' | 'crest';
export type HatStyle = 'beanie' | 'cap' | 'helmet' | 'brim' | 'topHat' | 'fur' | 'nurse' | 'headband' | 'hood' | 'bandana' | 'sailor' | 'beret' | 'circlet' | 'bikeHelmet' | 'peaked';

type Overlay = Record<View, Rows>;

const E = '................';

const SHORT: Overlay = {
  front: [E, '....kkkkkkkk....', '...khhhllhhhk...', '..khhllhhhhhhk..', '..khlhhhhhhhHk..', '.khhhhhhhhhhhHk.', '.khhh.hh.hhhHHk.', '.khh......h.hHk.', '.kh..........Hk.'],
  back: [E, '....kkkkkkkk....', '...khhhllhhhk...', '..khhllhhhhhhk..', '..khlhhhhhhhhk..', '.khhhhhhhhhhhHk.', '.khhhhhhhhhhhHk.', '.khhhhhhhhhhhHk.', '.kHhhhhhhhhhHHk.', '..kHhhhhhhhHHk..', '..kHHHhhhhHHHk..'],
  side: [E, '....kkkkkkkk....', '...khhhhllhhk...', '..khhhhhhllhhk..', '..khhhhhhhhhhk..', '..kHhhhhhhhhhk..', '..kHhhhhhhh.hk..', '..kHhhhh.h......', '..kHHhhh........', '..kHHHh.........', '...kHH..........'],
};

const LONG: Overlay = {
  front: [...SHORT.front.slice(0, 7), '.khhh.....hhhHk.', '.khh.......hhHk.', '.khh........HHk.', '.khh........HHk.', '.khhk......kHHk.', '.khhk......kHHk.', '.kHHk......kHHk.', '..kk........kk..'],
  back: [...SHORT.back.slice(0, 8), '.khhhhhhhhhhhHk.', '.khhhhhhhhhhhHk.', '.khhhhhhhhhhHHk.', '.khhhhhhhhhhHHk.', '.khhhhhhhhhhHHk.', '.kHhhHhhhhHhHHk.', '..kHHkHHHHkHHk..', '...kk.kkkk.kk...'],
  side: [...SHORT.side.slice(0, 6), '..kHhhhhhhh.hk..', '..kHhhhhhh......', '..kHhhhhh.......', '..kHhhhhh.......', '..kHhhhhk.......', '..kHhhhhk.......', '..kHHhhhk.......', '...kHHhk........', '....kkk.........'],
};

const BOB: Overlay = {
  front: [...SHORT.front.slice(0, 6), '.khhhhhhhhhhhHk.', '.khhh......hhHk.', '.khh........HHk.', '.khh........HHk.', '..kHk......kHk..'],
  back: [...SHORT.back.slice(0, 9), '.khhhhhhhhhhHHk.', '.kHHhhhhhhhHHHk.', '..kkkkkkkkkkkk..'],
  side: [...SHORT.side.slice(0, 6), '..kHhhhhhhhhhk..', '..kHhhhhhh......', '..kHhhhhh.......', '..kHhhhhh.......', '..kHHHHhk.......', '...kkkkk........'],
};

/** Mèches qui dépassent en haut. */
const spikes = (base: Overlay): Overlay => ({
  front: ['...k..kk..kk....', '..khkkhhkkhhk...', '..khhhhhhhhhkk..', '..khhllhhhhhhk..', ...base.front.slice(4)],
  back: ['...k..kk..kk....', '..khkkhhkkhhk...', '..khhhhhhhhhkk..', '..khhllhhhhhhk..', ...base.back.slice(4)],
  side: ['..k..kk..kk.....', '..khkhhkkhhk....', '..khhhhhhhhhkk..', '.kkhhhhhllhhhk..', '.khhhhhhhhhhhk..', '..khhhhhhhhhhk..', ...base.side.slice(6)],
});

const CURLY: Overlay = {
  front: ['...kkk.kk.kkk...', '..khhhkhhkhhhk..', '.khhlhhhlhhhhHk.', '.khlhhhhhhhhhHk.', 'khhhhhhhhhhhhhHk', 'khhhhhhhhhhhhHHk', 'khhh.hh.hh.hhHHk', '.khh........HHk.', '.kHk........kHk.'],
  back: ['...kkk.kk.kkk...', '..khhhkhhkhhhk..', '.khhlhhhlhhhhHk.', '.khlhhhhhhhhhHk.', 'khhhhhhhlhhhhhHk', 'khhhlhhhhhhhhHHk', 'khhhhhhhhhlhhHHk', '.khhhhlhhhhhHHk.', '.kHhhhhhhhhhHHk.', '..kHHhhkhhHHHk..', '...kk.kkkk.kk...'],
  side: ['...kkk.kk.kk....', '..khhhkhhkhhk...', '.khhhhhhhlhhhk..', '.khhhlhhhhlhhhk.', 'kHhhhhhhhhhhhhk.', 'kHhhhhhhhhhhhk..', '.kHhhhlhhh.hk...', '.kHHhhhhh.......', '..kHHhhk........', '...kkkk.........'],
};

const BUN: Overlay = {
  front: ['.....kkkkkk.....', '....khhllhhk....', '...kkkhhhhkkk...', '..khhllhhhhhhk..', ...SHORT.front.slice(4)],
  back: ['.....kkkkkk.....', '....khhllhhk....', '...kkhhhhhHkk...', '..khhkkkkkkhhk..', ...SHORT.back.slice(4)],
  side: ['................', '.kkk.kkkkkkk....', 'khhlkhhhllhhk...', 'khhhkhhhhhllhk..', '.kkkhhhhhhhhhk..', ...SHORT.side.slice(5)],
};

const PONYTAIL: Overlay = {
  front: SHORT.front,
  back: [...SHORT.back.slice(0, 5), '.khhhkaaaakhhHk.', '.khhhkhllhkhhHk.', '.khhhkhlhhkhhHk.', '.kHhhkhhhhkhHHk.', '..kHhkhhhHkHHk..', '..kHHkhhhHkHHk..', '....khhhhHk.....', '....kkhhHkk.....', '......khk.......', '.......k........'],
  side: [E, '....kkkkkkkk....', '...khhhhllhhk...', '..khhhhhhllhhk..', '.kaahhhhhhhhhk..', 'khhakhhhhhhhhk..', 'khhkkhhhhhh.hk..', 'khhk.khh.h......', 'kHhk.kHh........', 'kHHk..kk........', '.kHk............', '..k.............'],
};

const BRAIDS: Overlay = {
  front: [...SHORT.front.slice(0, 7), '.khh......h.hHk.', '.khh........hHk.', '.kHh........HHk.', '.khhk......khHk.', '.kaak......kaak.', '.khhk......khHk.', '..kk........kk..'],
  back: [...SHORT.back.slice(0, 9), '.khhkHhhhhHkHHk.', '.khHkkkkkkkkhHk.', '.kaak......kaak.', '.khHk......khHk.', '..kk........kk..'],
  side: [...SHORT.side.slice(0, 7), '..kHhhhh.h......', '..kHhhhk........', '..kHHhhk........', '...khHhk........', '...kaaak........', '...khHhk........', '....kkk.........'],
};

const SLICK: Overlay = {
  front: [E, '....kkkkkkkk....', '...khhlhhlhhk...', '..khhlhhlhhlhk..', '..khlhhlhhlhHk..', '.khhk......khHk.', '.khk........kHk.', '.kh..........Hk.'],
  back: SHORT.back,
  side: [E, '....kkkkkkkk....', '...khhhhhhllk...', '..khhhhllhhhhk..', '..khhllhhhhhk...', '..kHhhhhhh......', '..kHhhhhh.......', '..kHhhh.........', '..kHHhh.........', '..kHHH..........'],
};

const BALD: Overlay = {
  front: [E, E, E, E, E, '.kh..........Hk.', '.khh........HHk.', '.kh..........Hk.'],
  back: [E, E, E, E, E, '.khh........hHk.', '.khhhhhhhhhhhHk.', '.khhhhhhhhhhhHk.', '.kHhhhhhhhhhHHk.', '..kHHHHHHHHHHk..'],
  side: [E, E, E, E, E, '..khh...........', '..khhhh.........', '..kHhhh.........', '..kHHhh.........', '..kHHH..........'],
};

/** Crête courte, tempes rasées. */
const CREST: Overlay = {
  front: ['.....khhhhk.....', '....kkhllhkk....', '...k.khhhhk.k...', '......hhhh......', '.......hh.......', '.H............H.', '.H............H.'],
  back: ['.....khhhhk.....', '....kkhllhkk....', '...k.khhhhk.k...', '.....khhhhk.....', '.....khhhhk.....', '.....khhhHk.....', '.....khhhHk.....', '......khHk......', '.......kk.......'],
  side: ['...kkkkkkkkk....', '..khhhhllhhhk...', '..khhhhhhhhhk...', '..kkHHHHHHHkk...', '..kH............', '..kH............', '..kk............'],
};

export const HAIR: Record<HairStyle, Overlay> = {
  short: SHORT,
  spiky: spikes(SHORT),
  long: LONG,
  bob: BOB,
  bun: BUN,
  ponytail: PONYTAIL,
  curly: CURLY,
  braids: BRAIDS,
  wild: spikes(LONG),
  slick: SLICK,
  bald: BALD,
  crest: CREST,
};

const BEANIE: Overlay = {
  front: ['.....kkkkkk.....', '...kkaaLLaakk...', '..kaaLLaaaaaak..', '..kaLaaaaaaaAk..', '.kaaaaaaaaaaAAk.', '.kwwwwwwwwwwwwk.', '..WWWWWWWWWWWW..'],
  back: ['.....kkkkkk.....', '...kkaaLLaakk...', '..kaaLLaaaaaak..', '..kaLaaaaaaaAk..', '.kaaaaaaaaaaAAk.', '.kwwwwwwwwwwwwk.', '..WWWWWWWWWWWW..'],
  side: ['.....kkkkkk.....', '...kkaaaaLakk...', '..kaaaaaaaLLak..', '..kAaaaaaaaLak..', '..kAaaaaaaaaaak.', '..kwwwwwwwwwwwk.', '...WWWWWWWWWWW..'],
};

const CAP: Overlay = {
  front: ['.....kkkkkk.....', '...kkaaLLaakk...', '..kaaaLLaaaaak..', '..kaaawwwwaaAk..', '.kaaaawwwwaaAAk.', '.kAAAAAAAAAAAAk.', '.kkkkkkkkkkkkkk.'],
  back: ['.....kkkkkk.....', '...kkaaLLaakk...', '..kaaLLaaaaaak..', '..kaLaaaaaaaAk..', '.kaaaaaaaaaaAAk.', '.kAAAAkkkkAAAAk.'],
  side: ['.....kkkkkk.....', '...kkaaaaLakk...', '..kaaaaaaaLLak..', '..kAaaaaaaaaak..', '..kAaaaaaaaaakk.', '..kAAAAAAAAAAAAk', '...kkkkkkkkkkkk.'],
};

const HELMET: Overlay = {
  front: ['.....kkkkkk.....', '...kkaLwwLakk...', '..kaaaywwyaaak..', '..kaLawwwwaaAk..', '.kaaaaawwaaaAAk.', 'kAAAAAAAAAAAAAAk', '.kkkkkkkkkkkkkk.'],
  back: ['.....kkkkkk.....', '...kkaaLLaakk...', '..kaaLLaaaaaak..', '..kaLaaaaaaaAk..', '.kaaaaaaaaaaAAk.', 'kAAAAAAAAAAAAAAk', '.kkkkkkkkkkkkkk.'],
  side: ['.....kkkkkk.....', '...kkaaaaLakkk..', '..kaaaaaaaLawwk.', '..kAaaaaaaaawyk.', '..kAaaaaaaaaakk.', '.kAAAAAAAAAAAAAk', '..kkkkkkkkkkkkk.'],
};

const BRIM: Overlay = {
  front: ['.....kkkkkk.....', '....kaaLLaak....', '...kaaLLaaaAk...', '...kwwwwwwwWk...', '.kkaaaaaaaaaAkk.', 'kaLaaaaaaaaaaaAk', '.kkAAAAAAAAAAkk.', '...kkkkkkkkkk...'],
  back: ['.....kkkkkk.....', '....kaaLLaak....', '...kaaLLaaaAk...', '...kwwwwwwwWk...', '.kkaaaaaaaaaAkk.', 'kaLaaaaaaaaaaaAk', '.kkAAAAAAAAAAkk.', '...kkkkkkkkkk...'],
  side: ['.....kkkkkk.....', '....kaaaLLak....', '...kAaaaaaLak...', '...kWwwwwwwwk...', '.kkaaaaaaaaaakk.', 'kAaaaaaaaaaaLaak', '.kkAAAAAAAAAAkk.', '...kkkkkkkkkk...'],
};

const TOP_HAT: Overlay = {
  front: ['....kkkkkkkk....', '....kaLLaaAk....', '....kaLaaaAk....', '....kwwwwwWk....', '..kkaaaaaaAAkk..', '.kaaaaaaaaaaAAk.', '..kkkkkkkkkkkk..'],
  back: ['....kkkkkkkk....', '....kaLLaaAk....', '....kaLaaaAk....', '....kwwwwwWk....', '..kkaaaaaaAAkk..', '.kaaaaaaaaaaAAk.', '..kkkkkkkkkkkk..'],
  side: ['....kkkkkkkk....', '....kAaaaLak....', '....kAaaaLak....', '....kWwwwwwk....', '..kkAAaaaaaakk..', '.kAAaaaaaaaaaak.', '..kkkkkkkkkkkk..'],
};

const FUR: Overlay = {
  front: ['.....kkkkkk.....', '...kkaaLLaakk...', '..kaaLLaaaaaAk..', '.kkwwwwwwwwwwkk.', 'kwwwwwwwwwwwwWWk', 'kwwWwwwwWwwwWWWk', '.kwk........kWk.', '.kwk........kWk.', '.kwk........kWk.', '..kk........kk..'],
  back: ['.....kkkkkk.....', '...kkaaLLaakk...', '..kaaLLaaaaaAk..', '.kkwwwwwwwwwwkk.', 'kwwwwwwwwwwwwWWk', 'kwwWwwwwWwwwWWWk', '.kwwwwwwwwwwWWk.', '.kwwwWwwwwwWWWk.', '..kWWWWWWWWWWk..'],
  side: ['.....kkkkkk.....', '...kkaaaaLakk...', '..kAaaaaaaLLak..', '.kkwwwwwwwwwwkk.', 'kWwwwwwwwwwwwwwk', 'kWWwwwWwwwwWwwwk', '.kWwwwwk...kkkk.', '..kWwwwk........', '...kWwwk........', '....kkk.........'],
};

export const HATS: Record<HatStyle, Overlay> = {
  beanie: BEANIE,
  cap: CAP,
  helmet: HELMET,
  brim: BRIM,
  topHat: TOP_HAT,
  fur: FUR,
  nurse: {
    front: ['....kkkkkkkk....', '...kwwwaawwwk...', '...kwwaaaawWk...', '...kkwwaawWkk...', '....kkkkkkkk....'],
    back: ['....kkkkkkkk....', '...kwwwwwwwwk...', '...kwwwwwwwWk...', '....kkkkkkkk....'],
    side: ['....kkkkkkk.....', '...kWwwwwaak....', '...kWwwwaaak....', '...kkkkkkkkk....'],
  },
  headband: {
    front: [E, E, E, E, '.kaaaaaaaaaaaak.', '.kAAAAAAAAAAAAk.'],
    back: [E, E, E, E, '.kaaaaaaaaaaaak.', '.kAAAAAaaAAAAAk.', '.....kaAkaAk....', '.....kAkkkAk....', '......k...k.....'],
    side: [E, E, E, E, '.kkaaaaaaaaaak..', 'kaakAAAAAAAAAk..', 'kAk.............', '.k..............'],
  },
  hood: {
    front: ['.....kkkkkk.....', '...kkaaLLaakk...', '..kaaLLaaaaaak..', '.kaaLaaaaaaaaAk.', '.kaaAAAAAAAAaAk.', 'kaaAkkkkkkkkAaAk', 'kaAk........kAAk', 'kaAk........kAAk', 'kaAk........kAAk', 'kaaAk......kAaAk', '.kaaAk....kAaAk.', '..kaaAAAAAAaAk..', '...kkaaaaaakk...'],
    back: ['.....kkkkkk.....', '...kkaaLLaakk...', '..kaaLLaaaaaak..', '.kaaLaaaaaaaaAk.', '.kaaaaaaaaaaaAk.', 'kaaaaaaaaaaaaAAk', 'kaaaaaaaaaaaaAAk', 'kaaaaaaaaaaaaAAk', 'kaaaaaaaaaaaaAAk', 'kAaaaaaaaaaaAAAk', '.kAaaaaaaaaAAAk.', '..kAAaaaaaAAAk..', '...kkAAAAAAkk...'],
    side: ['....kkkkkkk.....', '..kkaaaaLLakk...', '.kaaaaaaaaLLak..', '.kaaaaaaaaaaaak.', 'kAaaaaaaaaAAAAk.', 'kAaaaaaaaAkkkk..', 'kAaaaaaaAk......', 'kAaaaaaaAk......', 'kAaaaaaaAk......', '.kAaaaaaaAk.....', '.kAAaaaaaaAkk...', '..kAAaaaaaaAk...', '...kkAAAAAkk....'],
  },
  bandana: {
    front: ['................', '....kkkkkkkk....', '...kaaaLLaaak...', '..kaaLwaaawaak..', '..kawaaawaaaAk..', '.kAAAAAAAAAAAAk.'],
    back: ['................', '....kkkkkkkk....', '...kaaaLLaaak...', '..kaaLwaaawaak..', '..kawaaawaaaAk..', '.kAAAkaaaakAAAk.', '.....kaAAak.....', '.....kk..kk.....'],
    side: ['................', '....kkkkkkkk....', '...kaaaaLLaak...', '..kawaaaawaaak..', '.kkaaawaaaaaak..', 'kaakAAAAAAAAAk..', 'kAk.............', '.k..............'],
  },
  sailor: {
    front: ['....kkkkkkkk....', '..kkwwwwwwwwkk..', '..kwwwwwwwwwWk..', '..kaaaaaaaaaAk..', '...kkkkkkkkkk...'],
    back: ['....kkkkkkkk....', '..kkwwwwwwwwkk..', '..kwwwwwwwwwWk..', '..kaaaaaaaaaAk..', '...kkkkkkkkkk...', '......kakak.....', '......kakak.....'],
    side: ['....kkkkkkkk....', '..kkwwwwwwwwkk..', '..kWwwwwwwwwwk..', '..kAaaaaaaaaak..', '.kakkkkkkkkkk...', '.kak............', '..k.............'],
  },
  beret: {
    front: ['...kkkkkkkk.....', '.kkaaaLLaaakk...', 'kaaaaLaaaaaaak..', 'kaaaaaaaaaaaaAk.', '.kkAAAAAAAAAAAk.', '...kkkkkkkkkkk..'],
    back: ['.....kkkkkkkk...', '...kkaaLLaaakk..', '..kaaaaLaaaaaak.', '.kaaaaaaaaaaaaAk', '.kAAAAAAAAAAAkk.', '..kkkkkkkkkkk...'],
    side: ['...kkkkkkkk.....', '.kkaaaaaLLakk...', 'kAaaaaaaaaaaak..', 'kAaaaaaaaaaaaak.', '.kAAAAAAAAAAAk..', '..kkkkkkkkkkk...'],
  },
  circlet: {
    front: [E, E, E, E, '..aaaaawwaaaaA..', '.......ww.......'],
    back: [E, E, E, E, '..aaaaaaaaaaaA..'],
    side: [E, E, E, E, '...aaaaaaaawww..'],
  },
  bikeHelmet: {
    front: ['.....kkkkkk.....', '...kkawLLwakk...', '..kaawaaaawaak..', '..kaLwaaaawaAk..', '.kaaawaaaawaAAk.', '.kAAAAAAAAAAAAk.', '.kwk........kwk.', '.kw..........wk.'],
    back: ['.....kkkkkk.....', '...kkawLLwakk...', '..kaawaaaawaak..', '..kaLwaaaawaAk..', '.kaaawaaaawaAAk.', '.kAAAAAAAAAAAAk.'],
    side: ['.....kkkkkk.....', '...kkaaaaLakk...', '..kaawwwwwwwak..', '..kAaaaaaaaLak..', '..kAwwwwwwwwaak.', '..kAAAAAAAAAAAk.', '......w.........', '.......w........'],
  },
  peaked: {
    front: ['...kkkkkkkkkk...', '..kaaaLLLaaaAk..', '.kaaaaawwaaaaAk.', '..kAAAAwwAAAAk..', '..kwwwwwwwwwwk..', '.kkkkkkkkkkkkkk.'],
    back: ['...kkkkkkkkkk...', '..kaaaLLLaaaAk..', '.kaaaaaaaaaaaAk.', '..kAAAAAAAAAAk..', '..kwwwwwwwwwwk..'],
    side: ['...kkkkkkkkkk...', '..kAaaaaLLaaak..', '.kAaaaaaaaaaaak.', '..kAAAAAAAAAAk..', '..kwwwwwwwwwwkk.', '..........kkkkkk'],
  },
};
