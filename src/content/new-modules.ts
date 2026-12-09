/*
  MODULE TEXT: edit the words in this file and the app updates.

  - Each module is one { ... } entry in the list below, in the order they appear in the app.
  - `title` and `subtitle` show on the module's card in the New tab and at the top of the module.
  - `blocks` is the module page, top to bottom. Each block is one of:
      { type: 'p', text: '...' }             a paragraph
      { type: 'h2', text: '...' }            a section heading
      { type: 'infographic', caption: '...' } an infographic box with a caption under it
      { type: 'video', caption: '...' }       a video box with a caption under it
      { type: 'tip', text: '...' }           a pink "Tip." callout
      { type: 'ul', items: ['...', '...'] }    a bullet-point list
      { type: 'dash', items: ['...', '...'] }  a list with dashes
      { type: 'ol', items: ['...', '...'] }    a numbered list
      { type: 'checklist', items: ['...'] }   tick-off list (pink satin tick, strike-through); ticks are remembered on the device
      { type: 'undertone-quiz' }              the inline interactive undertone quiz
      { type: 'skin-quiz' }                   the inline interactive skin type quiz
      { type: 'base-quiz' }                   the inline interactive base & cheek quiz (Module 3)
      { type: 'prep-zones' }                  Aisha's swipeable moisture / oil / combined face zones (Module 1)
      { type: 'placement-zones' }             swipeable foundation / bronzer / concealer placement (Module 3)
      { type: 'compare', id: 'ashy' }         drag-to-compare photo; id is 'ashy' or 'two-toned' (Module 2)
      { type: 'undertones', items: [...] }     the tap-to-open undertone cards (warm, cool…);
                                               easiest to edit in the visual editor
    Add a block by copying a line, delete one by removing its line, reorder by moving lines.
    Keep the comma at the end of each block line.
  - Text goes between the quotes. For an apostrophe, put a backslash before it ('don\'t'),
    or wrap the text in double quotes instead ("don't").
  - In paragraphs, tips, list items and captions: **two stars** make text bold, *one star*
    makes it italic, and ***three stars*** make it both.
  - Lists inside a paragraph or tip: start lines with '1. ' for numbers, '- ' for dashes or
    '• ' (or '* ') for bullets. Put \n between lines, e.g. '1. Cleanse\n2. Tone\n3. Moisturise'.
    The separate 'ul' / 'dash' / 'ol' blocks above still work too.
  - Easier: run `npm run dev` and edit visually at http://localhost:5173/__dev/edit-modules
*/

import type { UndertoneItem } from '../lib/module-content'

export type Block =
  | { type: 'p'; text: string }
  | { type: 'h2'; text: string }
  | { type: 'infographic'; caption: string }
  | { type: 'video'; caption: string }
  | { type: 'tip'; text: string }
  | { type: 'ul' | 'dash' | 'ol'; items: string[] }
  | { type: 'checklist'; items: string[] }
  | { type: 'undertones'; items: UndertoneItem[] }
  | { type: 'undertone-quiz' }
  | { type: 'skin-quiz' }
  | { type: 'base-quiz' }
  | { type: 'prep-zones' }
  | { type: 'placement-zones' }
  | { type: 'compare'; id: 'ashy' | 'two-toned' }

export interface Module {
  title: string
  subtitle: string
  blocks: Block[]
}

export const MODULES: Module[] = [
  {
    title: 'Module 1 - Skin First ♥',
    subtitle:
      'Before a single product touches your face, you need to understand your canvas. That starts with your undertone.',
    blocks: [
      {
        type: 'h2',
        text: 'Introduction',
      },
      {
        type: 'p',
        text: "Hey! I'm really glad you're here. My name is Aisha, THEE dark skin beauty girl, and Back To Base-ics started on my TikTok because so many of you told me makeup felt intimidating, especially if you'd never done it before. Which step comes next, what goes where, which shade is yours: it can feel like everyone else got a manual you never did.\n\nI wanted you to feel like you could do it, one step at a time. So this guide takes it back to the fundamentals, with every step explained, so you know not just what to do but why.\n\nAnd because I've lived the shade-matching struggle on deeper skin, that's built into every step too. If you've ever followed a tutorial exactly and it just didn't translate, or watched your foundation oxidise and your contour go ashy, hear me: it wasn't you. It was never us. Makeup education wasn't built with deeper skin in mind, so I built it in here.\n\nThis guide is for anyone starting out with makeup, whatever your gender or age, and it's heavily centred on the tips that often get missed for deeper skin. My videos are linked throughout so you can see every step in action. Now let's get into it. We've got a face to beat.\n— Aisha ♥",
      },
      {
        type: 'h2',
        text: 'What is an Undertone?',
      },
      {
        type: 'p',
        text: 'Your skin tone is how light or deep you are. Your undertone is the colour that sits\nunderneath it. Two people can be exactly the same depth and need completely different\nfoundations, because their undertones are different. Get it wrong and your foundation\ncan look grey, ashy, orange or just off, even when the depth is right.',
      },
      {
        type: 'undertones',
        items: [
          {
            name: 'Warm',
            description: 'Golden, honey, copper or red-gold tones.',
            jewellery: 'Gold',
            colours: ['#673821', '#a76d47', '#d39161', '#c56941', '#844f46'],
            spot: [
              'Veins look green or olive',
              'Gold jewellery flatters you',
              'Skin tans to a golden brown',
            ],
            suitsNote: 'Shades marked W, G or golden',
            risks: ['Can look orange, exaggerate redness or appear too warm.'],
          },
          {
            name: 'Cool',
            description: 'Red-violet, plum or blue tones.',
            jewellery: 'Silver',
            colours: ['#ac656f', '#a65969', '#733841', '#90788e', '#917077'],
            spot: [
              'Veins look blue or purple',
              'Silver jewellery flatters you',
              'Skin can look rosy or flush easily',
            ],
            suitsNote: 'Shades marked C, R or rosy',
            risks: ['Can look ashy, grey, make skin look dull or bring out sallowness.'],
          },
          {
            name: 'Neutral',
            description: 'A balance; neither clearly golden nor rosy.',
            jewellery: 'Both',
            colours: ['#593829', '#895741', '#9b7466', '#9d6f67', '#844829'],
            spot: [
              'Veins look blue-green',
              'Gold and silver both work',
              'Hard to call warm or cool',
            ],
            suitsNote: 'Shades marked N',
            risks: [
              'Can pull grey or orange depending on which way the shade leans, or look flat and washed out.',
            ],
          },
          {
            name: 'Olive',
            description: 'A slight green or grey cast, often between neutral and warm.',
            jewellery: 'Both',
            colours: ['#5e3a29', '#805c3e', '#806245', '#907559', '#7b6c57'],
            spot: [
              'Skin has a green or grey cast in daylight',
              'Many foundations look too pink or too yellow',
              'Gold and silver can both work',
            ],
            suitsNote: 'Shades marked O',
            risks: ['Can pull orange or too warm when the shade lacks blue and green tones'],
          },
        ],
      },
      {
        type: 'p',
        text: "Here's the honest bit. The warm, cool and neutral system was not built with deeper skin in mind, and lots of us sit somewhere in between. Use it as a starting point, not a box.",
      },
      {
        type: 'h2',
        text: "Why I Don't Rate The Vein Test",
      },
      {
        type: 'p',
        text: "You've probably heard it: blue veins mean cool, green veins mean warm. On deeper skin, you often can't see your veins clearly, and the skin on your wrist doesn't always match\nyour face. **Skip it**",
      },
      {
        type: 'h2',
        text: 'How to Find Your Undertone',
      },
      {
        type: 'p',
        text: "1. **Look at skin the sun doesn't reach:** Check the inside of your arm in natural light. Golden or yellow suggests warm. Red, pink or blue suggests cool. Hard to call\nsuggests neutral. A greenish or grey cast suggests olive.\n\n2. **Try the jewellery test:** Hold gold and then silver against your face and neck. If gold\nlooks better, you're likely warm. If silver looks better, you're likely cool. If both work,\nyou're likely neutral.\n\n3. **Try the fabric test:** With a bare face, in natural light, hold bright white and then cream fabric under your chin. Bright white flattering you suggests cool. Cream suggests\nwarm. Both suggests neutral.\n\n4. **Confirm with the swatch test:** This is the one I trust most. At the counter, pick two or three shades of the same depth with different undertones. Swatch them side by side along your jaw and check in natural light. The one that disappears into your skin is\nyour undertone.",
      },
      {
        type: 'video',
        caption: 'Watch me do the swatch test',
      },
      {
        type: 'undertone-quiz',
      },
      {
        type: 'h2',
        text: 'Reading Shade Names',
      },
      {
        type: 'p',
        text: 'Many brands put a letter or word in the shade name to show the undertone, such as W for\nwarm, C for cool, N for neutral, R for red, G for golden or O for olive. Once you know your\nundertone, look for that letter first. Every brand labels differently though, so always\nswatch before you buy.',
      },
      {
        type: 'h2',
        text: 'Prep: Skincare First, Then Makeup Prep',
      },
      {
        type: 'p',
        text: "Good makeup starts with good skin. My prep comes in two parts: my skincare routine,\nthen my makeup prep. Don't skip either one.\n\n**My skincare routine**\n1. **Toner:** Applying toner right after cleansing adds surface moisture, which helps your\nserums and moisturiser absorb more evenly.\n2. **Hyaluronic acid:** It draws water to it, helping to deeply hydrate, plump and smooth\nyour skin.\n3. **Eye cream:** A targeted moisturiser to hydrate and plump the under-eye area.\n4. **Water-based moisturiser:**  A non-greasy formula that delivers deep hydration,\nespecially when paired with hyaluronic acid.\n5. **SPF:** Pick one that leaves no white cast on deeper skin and yes every single day.\n\n\n**My makeup prep routine**\n1. **Water-based moisturiser:**  A non-greasy formula that hydrates your skin before\nmakeup. It absorbs quickly, but give it 2 minutes to settle into your skin before the\nnext step. A fan helps speed this up.\n2. **Oil-controlling primer:**  A mattifying primer used only on your oil zones of your face to control shine, blur texture and help your make up last longer. Remeber for everyone its unique. \n\n\n\n",
      },
      {
        type: 'tip',
        text: 'Optional extra: moisture-locking balm. Not a must, but I use one after my moisturiser as\nan extra way of locking in moisture.',
      },
      {
        type: 'prep-zones',
      },
      {
        type: 'infographic',
        caption: 'prep placement map & my picks',
      },
      {
        type: 'p',
        text: "That last step is the secret. You don't need to treat your whole face the same way. Hydrate\neverywhere, then only blur and control oil where your face actually gets oily. Your skin\ntype test from Module 2 tells you where those zones are.",
      },
      {
        type: 'infographic',
        caption:
          'Interactive build your prep: readertaps through each step with a short video, and ticks of whats already in their routine. ',
      },
      {
        type: 'video',
        caption: 'Watch my full prep:',
      },
      {
        type: 'h2',
        text: 'Tools: An Investment, Not an Extra',
      },
      {
        type: 'p',
        text: "Your tools are a big part of how your makeup turns out. The same products can look\ncompletely different depending on what you apply them with.\nThink of your brushes as an investment. A good brush set costs around £40 to £70, and\nit's worth it in the long term. Cheap brushes are exactly that: CHEAP. They shed, they\nwear down easily, and you end up replacing them again and again.\n\n**What you'll need:**\nA set of good-quality face brushes\nA makeup sponge (beauty blender)\nA powder puff, for setting and baking. If you're a beginner, start with a brush and build\nup to the puff.\n",
      },
      {
        type: 'tip',
        text: "Optional extra: A fan, paper or handheld. I use one between steps to help each layer set\nfaster, so products don't mix when you go in with the next one.",
      },
    ],
  },
  {
    title: 'Module 2 - The Shade Match System',
    subtitle: 'think of simple subtitle',
    blocks: [
      {
        type: 'p',
        text: "This is the bit everyone asks me about, so let's get it right. First, you need to know your\nskin. Then my method is simple: match to the darkest part of your face, match your whole\nlook, and get matched in person before you shop online.oes here.",
      },
      {
        type: 'video',
        caption: 'Watch me shade match',
      },
      {
        type: 'h2',
        text: 'Before You Get Matched: Know Your Skin',
      },
      {
        type: 'p',
        text: "There are two things you need to know before your first shade match: your undertone and\nyour skin type. Your undertone decides which shade family suits you, and we covered that\nin Module 1. Your skin type decides which formula will actually sit well and last. \n\n**Find your skin type:**\n1. Wash your face with a gentle cleanser and pat it dry.\n2. Don't put anything on it. Leave it for about an hour.\n3. Check in with your skin and see what it does.\n",
      },
      {
        type: 'infographic',
        caption: 'what u notice / your skin type / look for   table',
      },
      {
        type: 'p',
        text: "Also think about whether your skin is:\n**Sensitive** — look for *fragrance-free formulas* and patch test first.\n**Acne-prone** — look for *non-comedogenic* formulas that won't clog pores.",
      },
      {
        type: 'skin-quiz',
      },
      {
        type: 'h2',
        text: 'Rule 1: Match to the Darkest Part of Your Face',
      },
      {
        type: 'p',
        text: "Deeper skin is rarely one even shade. The outer face, hairline and jaw are often deeper\nthan the centre. Match to the lightest part and your foundation will look grey or ashy\naround the edges. So match to the darkest part, then use concealer to brighten where you want lift. We'll cover that in Module 3.\n\n**How to do it in store:**\n\n1. Go in with a bare face, or at least one bare side.\n2. Pick three shades: the one you think is right, one lighter and one deeper.\n3. Swatch a stripe of each along your jaw, running down onto your neck.\n4. The right shade disappears into your skin. If it sits on top, looks grey or turns orange,\nmove on.",
      },
      {
        type: 'compare',
        id: 'ashy',
      },
      {
        type: 'h2',
        text: 'Rule 2: Match Your Whole Look, Not Just Your Face',
      },
      {
        type: 'p',
        text: "What you're wearing matters. If your chest, neck or shoulders are out, everything needs\nto match, or your makeup will look two-toned. Check your swatch against your neck and\nchest, not just your face. If they're different shades, pick one that bridges the two, or take\na little foundation or bronzer down onto your chest.",
      },
      {
        type: 'compare',
        id: 'two-toned',
      },
      {
        type: 'h2',
        text: 'Rule 3: Check It Before You Buy',
      },
      {
        type: 'p',
        text: '**Find natural light:** Step outside or stand by a window. Shop lighting can make a wrong\nshade look right.\n**Give it 10 to 15 minutes:** Some foundations oxidise and go darker or more orange as they settle, and it often shows more on deeper skin.\n**Ask for a sample:** if the counter offers one, and wear it for a full day before you\ncommit.',
      },
      {
        type: 'h2',
        text: 'Rule 4: Match In Store, Then Shop Online',
      },
      {
        type: 'p',
        text: 'I always recommend getting your first match in store. Once you have one shade that\nworks, you have a reference point, and the internet can do the rest.\n- **Findation:** Enter the foundation shades that have worked for you and it suggests\nmatches in other brands, based on what other users have matched. {{link:https://findation.com/}}\n- **Match My Makeup:** A shade finder for foundation, concealer and powder across\ndifferent brands.',
      },
      {
        type: 'tip',
        text: 'Use these as a shortlist, not a guarantee. Formulas oxidise differently, so check reviews\nfrom people with your skin tone before you buy.',
      },
      {
        type: 'h2',
        text: 'Your Shade Match Checklist',
      },
      {
        type: 'p',
        text: 'Tick these off before you buy:',
      },
      {
        type: 'checklist',
        items: [
          'I know my undertone',
          "I know my skin type, and whether I'm sensitive or acne-prone",
          'I went in with a bare face, or one bare side',
          'I swatched three shades along my jaw and down my neck',
          'I matched to the darkest part of my face',
          'I checked my neck and chest so nothing looks two-toned',
          'I checked the swatch in natural light',
          'I waited 10 to 15 minutes to see if it oxidised',
          'I asked for a sample to wear for a day',
          'I wrote my shade down below, ready to use on Findation or Match My Makeup',
        ],
      },
      {
        type: 'h2',
        text: 'My Shade Notes',
      },
      {
        type: 'p',
        text: "fill this in as you go, so you never have to start from scratch again.\n(**Interactive: My Shade Notes**. Shades save to the reader's account, with a button to\nopen Findation.)",
      },
    ],
  },
  {
    title: 'Module 3 - Placement That Actually Works',
    subtitle: 'to be decided. ',
    blocks: [
      {
        type: 'p',
        text: "There's no one placement that works for everyone. Where you put your makeup depends entirely on your face shape, and the goal is always to complement your features, not fight them. Someone with a round face can't use the same placement as someone with a square face, and the same goes for a heart-shaped face.",
      },
      {
        type: 'h2',
        text: 'My Order: Wet Products First',
      },
      {
        type: 'p',
        text: 'Once my prep is done, I go in with my wet products, in this order:\n1. Foundation\n2. Cream bronzer\n3. Concealer',
      },
      {
        type: 'placement-zones',
      },
      {
        type: 'h2',
        text: 'Your Base & Cheek Check',
      },
      {
        type: 'base-quiz',
      },
    ],
  },
  {
    title: 'Module 4 - Building Your Personal Beat',
    subtitle: 'Subtitle goes here',
    blocks: [
      {
        type: 'p',
        text: 'Module text goes here.',
      },
    ],
  },
  {
    title: 'Bonus - The Industry Bit',
    subtitle: 'Subtitle goes here',
    blocks: [
      {
        type: 'p',
        text: '',
      },
    ],
  },
]
