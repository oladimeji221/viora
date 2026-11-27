// ─────────────────────────────────────────────────────────────
//  THE CATALOGUE
//
//  Each product:
//    code      unique product code customers quote on WhatsApp
//    name      display name
//    price     number in Naira, or null to show "Price on request"
//    images    photo ids from /public/photos (first one is the cover)
//    cases     which display cases (categories) it appears in
//    includes  what comes in the set
//    detail    optional per-case close-up: { caseId: { img, focus, zoom } }
//    sold      true to show a "Sold" ribbon (optional)
//
//  Add new photos to /images, run `npm run images`, then reference
//  the printed id here.
//
//  Codes VL-SET-001..003 and VL-NEC-002 are already used in the printed
//  catalogue (Batch 001), so those numbers are skipped here.
// ─────────────────────────────────────────────────────────────

export const cases = [
  {
    id: 'statement',
    title: 'Statement Jewellery Sets',
    short: 'Statement Sets',
    intro: 'Bold, coordinated sets made to be the first thing anyone notices. Each one arrives complete, with necklace, earrings and often a matching bangle.',
    velvet: '#0e0c0b',
    tone: 'dark',
  },
  {
    id: 'necklaces',
    title: 'Necklaces & Chains',
    short: 'Necklaces',
    intro: 'Layered strands, pearl-style beads and long station chains. Pieces that sit beautifully on the collarbone or fall softly to the waist.',
    velvet: '#0f2a22',
    tone: 'dark',
  },
  {
    id: 'earrings',
    title: 'Earrings',
    short: 'Earrings',
    intro: 'A closer look at the earrings. Most come as part of a full set, so send us a message if you would like to ask about a pair on its own.',
    velvet: '#2a1230',
    tone: 'dark',
  },
  {
    id: 'bracelets',
    title: 'Bracelets & Bangles',
    short: 'Bracelets',
    intro: 'Mesh cuffs, crystal bangles and stackable gold-tone pieces. Wear one alone or build a stack of your own.',
    velvet: '#2a1a12',
    tone: 'dark',
  },
  {
    id: 'everyday',
    title: 'Everyday Luxury',
    short: 'Everyday',
    intro: 'Refined, easy pieces for workdays, brunches and quiet evenings. Enough polish to feel special, light enough to wear often.',
    velvet: '#e8dfd1',
    tone: 'light',
  },
  {
    id: 'bridal',
    title: 'Bridal & Occasion Jewellery',
    short: 'Bridal',
    intro: 'For the aisle, the reception and every celebration in between. Crystal-rich sets chosen to catch the light in every photograph.',
    velvet: '#3a0f18',
    tone: 'dark',
  },
  {
    id: 'boxes',
    title: 'Jewellery Boxes & Organisers',
    short: 'Boxes',
    intro: 'A beautiful home for your collection, with mirrored lids, ring rolls and soft-lined drawers to keep every piece safe.',
    velvet: '#ecd9d3',
    tone: 'light',
  },
  {
    id: 'gifting',
    title: 'Luxury Gifting',
    short: 'Gifting',
    intro: 'Complete sets presented in velvet cases and ready to give, for birthdays, anniversaries or a simple thank-you.',
    velvet: '#0d1a44',
    tone: 'dark',
  },
]

export const products = [
  // ── Statement sets ────────────────────────────────────────
  {
    code: 'VL-SET-004',
    name: 'Aurelia Leaf Collar Set',
    price: null,
    images: ['3383cd92', '5cdf8297', '841b42da', '7cfbdb59', 'e2b3c94e'],
    cases: ['statement', 'bridal', 'earrings'],
    includes: ['Collar necklace', 'Earrings'],
    description: 'Sculpted gold-tone leaves interlaced with marquise crystals, forming a collar that frames the neckline with drama.',
    detail: { earrings: { img: 'e2b3c94e', focus: '50% 22%', zoom: 1.25 } },
  },
  {
    code: 'VL-SET-005',
    name: 'Sahara V-Collar Set',
    price: null,
    images: ['090d251c', 'def20e6e'],
    cases: ['statement', 'earrings'],
    includes: ['V-collar necklace', 'Bangle', 'Earrings'],
    description: 'A plunging V-collar lined with champagne and midnight crystals, paired with a matching bangle and geometric drop earrings.',
    detail: { earrings: { img: '090d251c', focus: '50% 30%', zoom: 2.2 } },
  },
  {
    code: 'VL-SET-006',
    name: 'Crescent Pavé Set',
    price: null,
    images: ['img_9134'],
    cases: ['statement', 'bridal', 'earrings'],
    includes: ['Necklace', 'Bangle', 'Earrings'],
    description: 'Polished gold-tone crescents alternating with pavé crystal links, finished with a coordinating bangle and earrings.',
    detail: { earrings: { img: 'img_9134', focus: '50% 22%', zoom: 2.4 } },
  },
  {
    code: 'VL-SET-007',
    name: 'Sculpted Gold Torque Set',
    price: null,
    images: ['d6011f08'],
    cases: ['statement', 'earrings'],
    includes: ['Torque collar', 'Wrap bangle', 'Earrings'],
    description: 'A brushed gold-tone torque collar with a fluid, sculptural finish, paired with a wrap bangle and teardrop earrings.',
    detail: { earrings: { img: 'd6011f08', focus: '50% 33%', zoom: 2 } },
  },
  {
    code: 'VL-SET-008',
    name: 'Infinity Swirl Set',
    price: null,
    images: ['img_7274'],
    cases: ['bridal', 'statement', 'earrings'],
    includes: ['Necklace', 'Bangle', 'Earrings'],
    description: 'A crystal-feathered necklace that loops into an infinity swirl, with matching swirl earrings and a bangle.',
    detail: { earrings: { img: 'img_7274', focus: '50% 26%', zoom: 2.6 } },
  },
  {
    code: 'VL-SET-009',
    name: 'Golden Leaf Set',
    price: null,
    images: ['img_9566'],
    cases: ['statement', 'everyday', 'earrings'],
    includes: ['Necklace', 'Bangle', 'Earrings'],
    description: 'Graduated gold-tone leaves in a smooth collar, paired with a leaf bangle and earrings.',
    detail: { earrings: { img: 'img_9566', focus: '50% 30%', zoom: 2.4 } },
  },

  // ── Necklaces & chains ────────────────────────────────────
  {
    code: 'VL-NEC-001',
    name: 'Golden Pearl Necklace Set',
    price: 20000,
    images: ['4cf13e95'],
    cases: ['necklaces', 'everyday'],
    includes: ['Long necklace', 'Earrings'],
    description: 'A long necklace featuring pearl-style beads and textured gold-tone accents, paired with coordinating earrings.',
  },
  {
    code: 'VL-NEC-003',
    name: 'Tri-Tone Cascade Set',
    price: null,
    images: ['363c4c21', '247661e5', '6a38695a', '900c5502', 'cf5a5141'],
    cases: ['necklaces', 'earrings'],
    includes: ['Three-strand necklace', 'Drop earrings'],
    description: 'Three fine chains strung with gold, rose and silver-tone beads, falling in a soft cascade, with matching drop earrings.',
    detail: { earrings: { img: '247661e5', focus: '50% 12%', zoom: 1.6 } },
  },
  {
    code: 'VL-NEC-004',
    name: 'Ember Marquise Station Chain',
    price: null,
    images: ['e42495da', '0721518d', '19babb76', 'ff121ed2'],
    cases: ['necklaces', 'earrings'],
    includes: ['Long station chain', 'Earrings'],
    description: 'A long gold-tone chain set with pavé marquise stations flecked in red, finishing in a three-strand drape.',
    detail: { earrings: { img: '19babb76', focus: '55% 20%', zoom: 1.5 } },
  },
  {
    code: 'VL-NEC-005',
    name: 'Champagne Marquise Drape Set',
    price: null,
    images: ['img_7866'],
    cases: ['necklaces', 'earrings'],
    includes: ['Long necklace', 'Earrings'],
    description: 'Champagne pavé marquise stations on a long chain that gathers into three delicate drapes, with matching earrings.',
    detail: { earrings: { img: 'img_7866', focus: '50% 30%', zoom: 2.4 } },
  },
  {
    code: 'VL-NEC-006',
    name: 'Rainbow Tennis Necklace',
    price: null,
    images: ['266ea9b2'],
    cases: ['necklaces', 'gifting'],
    includes: ['Necklace'],
    description: 'A continuous line of square-cut crystals in a soft spectrum of rose, citrine, peridot and violet.',
  },
  {
    code: 'VL-NEC-007',
    name: 'Tassel Bead Set',
    price: null,
    images: ['eaa80679'],
    cases: ['necklaces'],
    includes: ['Layered necklace', 'Beaded bracelet', 'Earrings'],
    description: 'Layered strands of polished beads ending in tassel drops, with a matching beaded bracelet and earrings.',
  },
  {
    code: 'VL-NEC-008',
    name: 'Bar Pendant Chain Set',
    price: null,
    images: ['img_3930'],
    cases: ['necklaces', 'everyday'],
    includes: ['Chain with pendant', 'Earrings'],
    description: 'A gold-tone rope chain with a pavé bar pendant and coordinating earrings. Easy to wear every day.',
  },
  {
    code: 'VL-NEC-009',
    name: 'Gilded Link Chain',
    price: null,
    images: ['d3ea6b09'],
    cases: ['necklaces', 'everyday'],
    includes: ['Chain'],
    description: 'A polished gold-tone link chain that works on its own or layered with your favourite pendant.',
  },

  // ── Bracelets & bangles ───────────────────────────────────
  {
    code: 'VL-BRC-001',
    name: 'Duet Mesh Cuff & Ring',
    price: null,
    images: ['2a3f56c8', '83baaba1', 'e1bbcb41'],
    cases: ['bracelets', 'statement'],
    includes: ['Mesh cuff', 'Ring'],
    description: 'A wide, flexible mesh cuff in gold and gunmetal tones, paired with a matching ring.',
  },
  {
    code: 'VL-BRC-002',
    name: 'Gilded Mesh Cuff',
    price: null,
    images: ['505cb56d'],
    cases: ['bracelets'],
    includes: ['Cuff'],
    description: 'Rows of textured gold-tone beads woven into a soft, wide cuff.',
  },
  {
    code: 'VL-BRC-003',
    name: 'Soleil Bangle & Ring',
    price: null,
    images: ['7e874336', 'f65eb1c4'],
    cases: ['bracelets', 'gifting'],
    includes: ['Bangle', 'Cocktail ring'],
    description: 'A pavé sunburst bangle and matching cocktail ring, made to catch the light whenever you move.',
  },
  {
    code: 'VL-BRC-004',
    name: 'Crystal Bangle Stack',
    price: null,
    images: ['img_1506'],
    cases: ['bracelets', 'bridal'],
    includes: ['Bangle stack'],
    description: 'A stack of gold-tone bangles lined with clear cut crystals. Wear them together or split them up.',
  },
  {
    code: 'VL-BRC-005',
    name: 'Gold & Ice Cuffs',
    price: null,
    images: ['img_3411'],
    cases: ['bracelets'],
    includes: ['Cuffs'],
    description: 'Wide cuffs in textured gold-tone and crystal pavé, made to be worn as a pair.',
  },
  {
    code: 'VL-BRC-006',
    name: 'Baguette Bangle Duo',
    price: null,
    images: ['img_3502'],
    cases: ['bracelets', 'bridal'],
    includes: ['Two bangles'],
    description: 'Two bangles set with baguette and round crystals in a gold-tone frame.',
  },
  {
    code: 'VL-BRC-007',
    name: 'Ice Crystal Bracelets',
    price: null,
    images: ['img_7928'],
    cases: ['bracelets', 'bridal'],
    includes: ['Bracelets'],
    description: 'Silver-tone bracelets set with floral and square-cut crystals for a bright, icy finish.',
  },
  {
    code: 'VL-BRC-008',
    name: 'Twisted Gold Bangles',
    price: null,
    images: ['img_9233'],
    cases: ['bracelets', 'everyday'],
    includes: ['Bangle set'],
    description: 'Ribbed, twisted gold-tone bangles that stack neatly and shine on their own.',
  },
  {
    code: 'VL-BRC-009',
    name: 'Charm Bangle Stack',
    price: null,
    images: ['img_5530'],
    cases: ['bracelets', 'everyday'],
    includes: ['Bangle stack'],
    description: 'Textured gold-tone bangles with a hanging charm, an easy finishing touch for any outfit.',
  },
  {
    code: 'VL-BRC-010',
    name: 'Stone Bead Bracelets',
    price: null,
    images: ['img_7603'],
    cases: ['everyday', 'bracelets'],
    includes: ['Bracelet set'],
    description: 'Stretch bracelets of polished stone-style and gold-tone beads, ready to mix and stack.',
  },

  // ── Everyday luxury ───────────────────────────────────────
  {
    code: 'VL-EVD-001',
    name: 'Rosé Rope Set',
    price: null,
    images: ['6ad8e6ec', 'a937d1af'],
    cases: ['everyday'],
    includes: ['Rope collar', 'Bangle', 'Earrings'],
    description: 'A rose-gold-tone rope collar with pavé stations, paired with a matching bangle and earrings.',
  },
  {
    code: 'VL-EVD-002',
    name: 'Double Strand Crystal Set',
    price: null,
    images: ['70557fd8'],
    cases: ['everyday', 'bridal'],
    includes: ['Two-strand necklace', 'Bracelet', 'Earrings'],
    description: 'Two fine strands of crystal-set chain with a delicate bracelet and stud earrings.',
  },
  {
    code: 'VL-EVD-003',
    name: 'Golden Bead Collar Set',
    price: null,
    images: ['img_4582'],
    cases: ['everyday'],
    includes: ['Collar', 'Bangle', 'Earrings'],
    description: 'A gold-tone beaded collar with drop earrings and a matching bangle.',
  },
  {
    code: 'VL-EVD-004',
    name: 'Chevron Chain Set',
    price: null,
    images: ['img_8855'],
    cases: ['everyday'],
    includes: ['Necklace', 'Bracelet', 'Earrings'],
    description: 'A fine chevron-link necklace with a matching bracelet and linear earrings, delicate enough for every day.',
  },

  // ── Luxury gifting (velvet-cased sets) ────────────────────
  {
    code: 'VL-GFT-001',
    name: 'Champagne Royale Case',
    price: null,
    images: ['0a554d54', 'a3acc3f7', '645763dc'],
    cases: ['gifting', 'bridal', 'earrings'],
    includes: ['Necklace', 'Drop earrings', 'Bracelet', 'Velvet presentation case'],
    description: 'Oval champagne crystals framed in pavé leaves, with a necklace, drop earrings and bracelet presented in a navy velvet case.',
    detail: { earrings: { img: '645763dc', focus: '28% 62%', zoom: 1.7 } },
  },
  {
    code: 'VL-GFT-002',
    name: 'Champagne Vine Case',
    price: null,
    images: ['19513737', '633d3c8d'],
    cases: ['gifting'],
    includes: ['Necklace', 'Earrings', 'Bracelet', 'Velvet presentation case'],
    description: 'A trailing vine of champagne crystals and gold-tone leaves, presented as a complete set in a velvet case.',
  },
  {
    code: 'VL-GFT-003',
    name: 'Ice Tennis Case',
    price: null,
    images: ['3caf6eaf', '8987ed7c'],
    cases: ['gifting', 'bridal'],
    includes: ['Tennis necklace', 'Earrings', 'Tennis bracelet', 'Velvet presentation case'],
    description: 'A clear-crystal tennis necklace, bracelet and earrings, cased in deep navy velvet. A timeless gift.',
  },
  {
    code: 'VL-GFT-004',
    name: 'Fleur Crystal Case',
    price: null,
    images: ['64e43ef3', 'dfa5a931'],
    cases: ['gifting', 'bridal'],
    includes: ['Necklace', 'Earrings', 'Bracelet', 'Velvet presentation case'],
    description: 'Crystal flowers linked into a graceful drop necklace, with matching bracelet and earrings in a velvet case.',
  },

  // ── Boxes & organisers ────────────────────────────────────
  {
    code: 'VL-BOX-001',
    name: 'Blush Two-Tier Jewellery Case',
    price: null,
    images: ['img_4772'],
    cases: ['boxes', 'gifting'],
    includes: ['Mirrored lid', 'Ring rolls', 'Pull-out drawer'],
    description: 'A blush textured case with a mirrored lid, lift-out tray, ring rolls and a lower drawer to keep a growing collection in order.',
  },
]

export const productsIn = (caseId) => {
  const list = products.filter((p) => p.cases.includes(caseId))
  // pieces whose main home is this case come first
  return list.sort((a, b) => (a.cases[0] === caseId ? 0 : 1) - (b.cases[0] === caseId ? 0 : 1))
}

export const byCode = (code) => products.find((p) => p.code === code)
