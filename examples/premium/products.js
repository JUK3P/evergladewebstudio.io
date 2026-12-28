// Tidewater Supply Co. — demo product catalog
// Used by shop.html, product.html, cart.html, and the featured grid on index.html.
// Product photos are real stock photos; see CREDITS.md.

window.TIDEWATER_CATEGORIES = [
  { key: 'carry', label: 'Carry' },
  { key: 'drinkware', label: 'Drinkware' },
  { key: 'wear', label: 'Wear' },
  { key: 'home', label: 'Home & camp' }
];

window.TIDEWATER_PRODUCTS = [
  {
    id: 'harbor-tote',
    name: 'Harbor Canvas Tote',
    category: 'carry',
    price: 48,
    badge: 'Best seller',
    badgeType: 'coral',
    featured: true,
    image: 'images/product-tote.jpg',
    alt: 'Natural canvas tote bag with shoulder handles on a soft grey background',
    blurb: 'Roomy heavyweight canvas tote with sturdy shoulder handles for groceries, beach days, and weekends away.',
    description: 'A roomy cotton canvas tote built for the way a coast weekend actually goes: towels, market peaches, a spare layer, and a bottle of water. The wide gusset lets it stand on its own when full, the long handles sit comfortably over a shoulder, and the interior pocket keeps keys and a phone in one place.',
    variants: [
      { label: 'Natural canvas', delta: 0 },
      { label: 'Harbor stripe', delta: 0 }
    ],
    details: [
      '18 oz heavyweight cotton canvas',
      'Reinforced 22 in shoulder handles',
      'Interior zip pocket and key leash',
      '16 × 14 × 5 in with a flat, stand-up bottom',
      'Riveted handle anchors and bound seams'
    ],
    care: 'Machine wash cold on a gentle cycle. Air dry. Do not bleach or tumble dry. The canvas softens with every wash and wear.'
  },
  {
    id: 'driftwood-mug',
    name: 'Driftwood Stoneware Mug',
    category: 'drinkware',
    price: 22,
    badge: 'New',
    badgeType: 'navy',
    featured: true,
    image: 'images/product-mug.jpg',
    alt: 'Plain white ceramic mug with a rounded handle on a pale grey background',
    blurb: 'A satin-glazed stoneware mug with a generous handle. For camp coffee, dock tea, or soup at sunset.',
    description: 'Our take on the everyday camp mug: heavy enough to feel good in the hand, simple enough to go from the kitchen to the trailhead without a second thought. The satin white glaze is easy to clean, and the rounded handle leaves room for two fingers even with gloves on.',
    variants: [
      { label: '12 oz', delta: 0 },
      { label: '16 oz', delta: 4 }
    ],
    details: [
      'Glazed stoneware with a satin white finish',
      '12 oz: 3.6 in tall · 16 oz: 4.4 in tall',
      'Dishwasher and microwave safe',
      'Comfort-grip handle with room for two fingers',
      'Packed in a recycled kraft gift box'
    ],
    care: 'Dishwasher and microwave safe. Hand wash to keep the glaze bright, and dry right away after use outdoors.'
  },
  {
    id: 'saltgrass-cap',
    name: 'Saltgrass Washed Cap',
    category: 'wear',
    price: 32,
    badge: null,
    badgeType: 'navy',
    featured: false,
    image: 'images/product-cap.jpg',
    alt: 'Washed charcoal-grey cotton cap with a curved brim on a pale background',
    blurb: 'Salt-faded cotton twill with a soft crown and curved brim. Broken in on day one.',
    description: 'A low-profile six-panel cap in washed charcoal cotton twill. The pre-curved brim keeps the sun off your face at the dock and on the trail, while the soft crown packs flat in a bag. The adjustable brass slide buckle gives it a clean finish without a plastic snap.',
    variants: [
      { label: 'Adjustable', delta: 0 }
    ],
    details: [
      '100% washed cotton twill',
      'Unstructured six-panel crown with stitched eyelets',
      'Pre-curved brim with a soft navy underside',
      'Adjustable brass slide buckle, fits most heads',
      'One size fits most, 21.5 to 24 in'
    ],
    care: 'Spot clean with cool water and a soft brush. Air dry away from direct heat. Do not machine wash.'
  },
  {
    id: 'sandbar-blanket',
    name: 'Sandbar Beach Blanket',
    category: 'home',
    price: 78,
    badge: 'Best seller',
    badgeType: 'coral',
    featured: true,
    image: 'images/product-blanket.jpg',
    alt: 'Stack of soft folded woven blankets in cream, blue, charcoal and blush tones',
    blurb: 'Thick woven recycled cotton in sun-washed stripes, with a tight weave that shakes sand right off.',
    description: 'A thick, soft cotton blanket woven tightly enough that sand stays on top and shakes right off. Big enough for two people and a picnic, in soft sun-washed stripes that look at home on the beach or the back of the porch sofa. A corner carry loop makes it easy to bring along.',
    variants: [
      { label: 'Sun-washed stripe', delta: 0 },
      { label: 'Harbor blue', delta: 0 }
    ],
    details: [
      '100% recycled cotton, woven in a tight herringbone',
      '60 × 70 in unfolded, big enough for two',
      'Sand shakes off; machine washable',
      'Hand-knotted fringe on both ends',
      'Corner carry loop with a brass snap'
    ],
    care: 'Machine wash cold with like colors. Tumble dry low. It gets softer with every wash.'
  },
  {
    id: 'tidepool-bottle',
    name: 'Tidepool Insulated Bottle',
    category: 'drinkware',
    price: 38,
    badge: null,
    badgeType: 'seafoam',
    featured: false,
    image: 'images/product-bottle.jpg',
    alt: 'Matte sage-green stainless steel water bottle with a matching lid',
    blurb: 'Double-wall stainless bottle with a matte sage finish and matching lid. Cold for 24 hours, no sweat.',
    description: 'A double-wall stainless bottle that keeps drinks cold for 24 hours and hot for 12. The matte sage finish looks good on a desk and will not sweat on a boat seat or in a beach bag. The matching screw lid seals tight and has a low-profile carry loop.',
    variants: [
      { label: '24 oz', delta: 0 },
      { label: '32 oz', delta: 6 }
    ],
    details: [
      '18/8 stainless steel, double-wall vacuum insulated',
      '24 oz: 10.4 in tall · 32 oz: 11.6 in tall',
      'Cold for 24 hours, hot for 12 hours',
      'Leakproof matching screw lid with a carry loop',
      'Fits standard car cup holders (24 oz)'
    ],
    care: 'Hand wash the body with warm soapy water. The lid is top-rack dishwasher safe. Do not freeze or use for carbonated drinks.'
  },
  {
    id: 'cove-lantern',
    name: 'Cove Camp Lantern',
    category: 'home',
    price: 64,
    badge: 'Low stock',
    badgeType: 'navy',
    featured: true,
    image: 'images/product-lantern.jpg',
    alt: 'Vintage-style metal lantern glowing beside a campfire and a hanging kettle',
    blurb: 'A weathered-steel lantern with a wire-guard glass globe and a warm flame-effect glow. At home on the porch or the picnic table.',
    description: 'A classic storm-lantern silhouette with a warm, modern heart. The weathered steel frame, wire-guard glass globe, and carry handle look as good on a bookshelf as they do on a picnic table. Inside, a dimmable amber LED flickers like a real flame and recharges by USB-C.',
    variants: [
      { label: 'Weathered steel / Amber', delta: 0 },
      { label: 'Sand / Amber', delta: 0 }
    ],
    details: [
      'Warm dimmable amber LED with a soft flame effect, 2700K',
      'Rechargeable via USB-C; 6 to 40 hours per charge',
      '9.5 in tall with a carry handle and hanging loop',
      'Weathered steel frame with a wire-guard glass globe',
      'USB-C charge cable and canvas storage bag included'
    ],
    care: 'Wipe clean with a dry cloth. Do not submerge. Charge every three months when stored so the battery stays healthy.'
  },
  {
    id: 'bayberry-candle',
    name: 'Bayberry Soy Candle',
    category: 'home',
    price: 26,
    badge: 'New',
    badgeType: 'navy',
    featured: false,
    image: 'images/product-candle.jpg',
    alt: 'Dark green glass candle jar with a wooden lid resting on a marble coaster',
    blurb: 'Hand-poured soy wax with bayberry, sea salt, and driftwood in a reusable green glass jar. Burns clean for 45 hours.',
    description: 'Hand-poured in small batches with soy wax and a cotton wick. Bayberry and sea salt sit on top of warm driftwood and a little cedar — the smell of a beach house with the windows open. The dark green glass jar and wooden lid are made to be kept and reused.',
    variants: [
      { label: '8 oz', delta: 0 }
    ],
    details: [
      '8 oz dark green glass jar, about 45 hours of burn time',
      '100% soy wax with a lead-free cotton wick',
      'Notes: bayberry, sea salt, driftwood, cedar',
      'Reusable jar with a wooden lid',
      'Phthalate-free fragrance oils'
    ],
    care: 'Trim the wick to 1/4 in before every burn. Let the wax melt across the full top on the first burn. Never leave a flame unattended.'
  },
  {
    id: 'shoreline-towel',
    name: 'Shoreline Turkish Towel',
    category: 'home',
    price: 44,
    badge: null,
    badgeType: 'coral',
    featured: false,
    image: 'images/product-towel.jpg',
    alt: 'Stack of folded striped Turkish cotton towels with hand-knotted fringe on a warm sand background',
    blurb: 'Quick-drying flat-woven Turkish cotton with hand-knotted fringe. Packs small and softens every wash.',
    description: 'A flat-woven Turkish cotton towel with soft sun-washed stripes and hand-knotted tassels. It dries fast in the sun, takes up almost no room in a bag, and works as a towel, a wrap, or a picnic blanket in a pinch.',
    variants: [
      { label: 'Sun-washed stripe', delta: 0 },
      { label: 'Harbor blue', delta: 0 }
    ],
    details: [
      '100% long-staple Turkish cotton',
      '38 × 70 in, lightweight at 10 oz',
      'Quick-drying flat weave, pre-washed for softness',
      'Hand-knotted tassels on both ends',
      'Folds down to the size of a paperback'
    ],
    care: 'Machine wash cold with like colors. Tumble dry low or line dry. It gets softer and more absorbent with every wash.'
  }
];
