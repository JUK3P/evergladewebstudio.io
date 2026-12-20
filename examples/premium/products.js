// Tidewater Supply Co. — demo product catalog
// Used by shop.html, product.html, cart.html, and the featured grid on index.html.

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
    image: 'images/tote.svg',
    alt: 'Natural canvas tote bag with leather handles and coral stripes',
    blurb: 'Roomy 18 oz canvas tote with leather handles for groceries, beach days, and weekends away.',
    description: 'A roomy 18 oz cotton canvas tote with vegetable-tanned leather handles that soften with every trip. It stands up on its own when full, slings over a shoulder, and holds groceries, beach towels, or a weekender\u2019s worth of gear without complaint.',
    variants: [
      { label: 'Natural canvas', delta: 0 },
      { label: 'Navy stripe', delta: 0 }
    ],
    details: [
      '18 oz heavyweight cotton canvas',
      'Vegetable-tanned leather handles, 18 in drop',
      'Interior zip pocket and key leash',
      '16 × 14 × 5 in with a flat, stand-up bottom',
      'Riveted handle anchors'
    ],
    care: 'Machine wash cold on a gentle cycle. Air dry. Do not bleach or tumble dry. The leather handles darken beautifully over time.'
  },
  {
    id: 'driftwood-mug',
    name: 'Driftwood Enamel Mug',
    category: 'drinkware',
    price: 22,
    badge: 'New',
    badgeType: 'navy',
    featured: true,
    image: 'images/mug.svg',
    alt: 'Cream enamel camp mug with a navy rim and coral wave emblem',
    blurb: 'Lightweight enamel mug with a navy rolled rim. For camp coffee, dock tea, or soup at sunset.',
    description: 'Our take on the classic camp mug: light in the hand, tough on the table, and finished with a navy rolled rim and a small coral wave. It goes from the kitchen to the trailhead without a second thought.',
    variants: [
      { label: '12 oz', delta: 0 },
      { label: '16 oz', delta: 4 }
    ],
    details: [
      'Enamel-coated steel with a rolled navy rim',
      '12 oz: 3.6 in tall · 16 oz: 4.4 in tall',
      'Weighs just 5.6 oz empty',
      'Coral wave emblem fired onto the front',
      'Packed in a recycled kraft gift box'
    ],
    care: 'Hand wash with mild soap and dry right away. Not for the microwave. Like every enamel mug worth owning, the rim will chip a little if it takes a hard drop.'
  },
  {
    id: 'saltgrass-cap',
    name: 'Saltgrass Trucker Cap',
    category: 'wear',
    price: 32,
    badge: null,
    badgeType: 'navy',
    featured: false,
    image: 'images/cap.svg',
    alt: 'Washed navy trucker cap with mesh back and coral wave patch',
    blurb: 'Washed navy canvas front with a breathable mesh back. Broken-in on day one.',
    description: 'A low-profile trucker cap with a washed navy canvas front, a breathable mesh back, and a coral wave patch on the crown. The pre-curved brim keeps the sun off your face at the dock and on the trail.',
    variants: [
      { label: 'Adjustable', delta: 0 }
    ],
    details: [
      '100% cotton canvas front, recycled polyester mesh back',
      'Adjustable snapback fits most heads, 21.5 to 24 in',
      'Pre-curved brim with a soft navy underside',
      'Woven coral wave patch on the front panel',
      'Six-panel construction with stitched eyelets'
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
    image: 'images/blanket.svg',
    alt: 'Folded Sandbar beach blanket with terracotta and seafoam stripes and fringe',
    blurb: 'Thick woven recycled cotton with a tight sand-repelling weave and warm terracotta stripes.',
    description: 'A thick, soft cotton blanket woven tightly enough that sand stays on top and shakes right off. Big enough for two people and a picnic, with a corner carry loop so it is easy to bring along.',
    variants: [
      { label: 'Terracotta stripe', delta: 0 },
      { label: 'Seafoam stripe', delta: 0 }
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
    image: 'images/bottle.svg',
    alt: 'Seafoam insulated water bottle with navy lid and cream wave emblem',
    blurb: 'Double-wall stainless bottle with a matte seafoam finish. Cold for 24 hours, no sweat.',
    description: 'A double-wall stainless bottle that keeps drinks cold for 24 hours and hot for 12. The matte seafoam finish looks good on a desk and will not sweat on a boat seat or in a beach bag.',
    variants: [
      { label: '24 oz', delta: 0 },
      { label: '32 oz', delta: 6 }
    ],
    details: [
      '18/8 stainless steel, double-wall vacuum insulated',
      '24 oz: 10.4 in tall · 32 oz: 11.6 in tall',
      'Cold for 24 hours, hot for 12 hours',
      'Leakproof screw lid with a carry loop',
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
    image: 'images/lantern.svg',
    alt: 'Brass and navy camp lantern with a warm glowing glass globe',
    blurb: 'A brass and navy lantern with a warm dimmable glow. At home on the porch or the picnic table.',
    description: 'A rechargeable camp lantern with a brass cage, a navy cap and base, and a warm LED that dims from a bright camp light down to a porch candle. It looks as good on a bookshelf as it does on a picnic table.',
    variants: [
      { label: 'Brass / Navy', delta: 0 },
      { label: 'All Sand', delta: 0 }
    ],
    details: [
      'Warm dimmable LED, 2700K, 40 to 400 lumens',
      'Rechargeable via USB-C; 6 to 40 hours per charge',
      '9 in tall with a carry handle and hanging loop',
      'Steel body with a powder-coated finish',
      'Charge cable and canvas storage bag included'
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
    image: 'images/candle.svg',
    alt: 'Bayberry soy candle in an amber glass jar with a small flame',
    blurb: 'Hand-poured soy wax with bayberry, sea salt, and driftwood. Burns clean for 45 hours.',
    description: 'Hand-poured in small batches with soy wax and a cotton wick. Bayberry and sea salt sit on top of warm driftwood and a little cedar \u2014 the smell of a beach house with the windows open.',
    variants: [
      { label: '8 oz', delta: 0 }
    ],
    details: [
      '8 oz amber glass jar, about 45 hours of burn time',
      '100% soy wax with a lead-free cotton wick',
      'Notes: bayberry, sea salt, driftwood, cedar',
      'Reusable jar with a brushed wooden lid',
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
    image: 'images/towel.svg',
    alt: 'Folded Shoreline Turkish towel with coral and seafoam stripes and tassels',
    blurb: 'Quick-drying Turkish cotton with coral stripes. Packs small and softens every wash.',
    description: 'A flat-woven Turkish cotton towel with coral and seafoam stripes and hand-knotted tassels. It dries fast in the sun, takes up almost no room in a bag, and works as a towel, a wrap, or a picnic blanket in a pinch.',
    variants: [
      { label: 'Coral stripe', delta: 0 },
      { label: 'Sand stripe', delta: 0 }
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
