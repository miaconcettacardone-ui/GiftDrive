/* =====================================================================
   SITE CONFIG — edit everything about the drive here.
   Prices, quantities and dates below are ESTIMATES / PLACEHOLDERS.
   Change them and the whole site (totals, tables, form) updates.
   ===================================================================== */

window.SITE = {
  orgName: "ProjectNEMO",
  driveName: "Holiday Gift Drive",

  // Paste your Google Apps Script web-app URL here (see README.md).
  // Until this is set, the form will not submit.
  formEndpoint: "",

  // Optional: where people actually send money (PayPal, Venmo, Zeffy, GoFundMe...).
  // Shown after someone pledges money. Leave "" to hide.
  paymentLink: "",
  paymentLabel: "Complete your donation",

  contactEmail: "inquiry@projectnemo.org",

  mission:
    "We buy and collect gifts — blankets, toys, clothes, socks, hygiene products, books and stationery — " +
    "wrap them at a friendly gift-wrapping contest, and deliver them to people and animals in need " +
    "across Pinellas County: homeless shelters, foster youth, families escaping domestic violence, " +
    "hospitals, seniors, and animal shelters & rescues.",

  missionExtra:
    "Every gift is packed as a care package of about $15, built for one person or animal. " +
    "Some supplies are bought in bulk to stretch every dollar further.",

  // Key dates (dateLabel overrides how the date is shown)
  timeline: [
    { date: "2026-12-06", label: "Sign-ups close", detail: "Last day to pledge items, pledge money or sign up to volunteer." },
    { date: "2026-12-13", label: "Item drop-off deadline", detail: "All purchased items dropped off (wrapped or unwrapped)." },
    { date: "2026-12-14", label: "Gift-wrapping contest", detail: "Volunteers wrap every package — best wrap wins bragging rights." },
    { date: "2026-12-18", dateLabel: "Fri–Sun, December 18–20", label: "Delivery days", detail: "Packages delivered to our partner organisations." },
  ],

  // Drop-off windows item donors can choose from (times are PLACEHOLDERS)
  dropoffSlots: [
    "Tue Dec 8 · 5pm–7pm",
    "Thu Dec 10 · 5pm–7pm",
    "Sat Dec 12 · 10am–1pm",
    "Sun Dec 13 · 1pm–4pm",
  ],

  // Volunteer shifts (times are PLACEHOLDERS)
  volunteerShifts: [
    { id: "wrap", label: "Gift-wrapping contest", when: "Mon Dec 14 · 5pm–8pm" },
    { id: "deliver-18", label: "Delivery run", when: "Fri Dec 18 · 3pm–6pm" },
    { id: "deliver-19", label: "Delivery run", when: "Sat Dec 19 · 10am–2pm" },
    { id: "deliver-20", label: "Delivery run", when: "Sun Dec 20 · 10am–2pm" },
  ],

  /* -------------------------------------------------------------------
     CARE PACKAGES
     packages = how many of this package we plan to build (PLACEHOLDER)
     cost     = estimated bulk price per unit, in USD (ESTIMATE)
     perPackage = units of that item in one package
     ------------------------------------------------------------------- */
  categories: [
    {
      id: "adults",
      name: "Adults",
      icon: "adults",
      blurb: "Comfort package for adults in shelters and the foster-care system.",
      packages: 30,
      goesTo: ["hep", "pinellas-hope", "safe-harbor", "jfcs", "casa"],
      items: [
        { id: "adult-blanket", name: "Fleece blanket", cost: 4.0 },
        { id: "adult-socks", name: "Pack of socks", cost: 2.0 },
        { id: "adult-oral", name: "Toothbrush & toothpaste", cost: 1.25 },
        { id: "adult-wash", name: "Shampoo & body wash", cost: 2.0 },
        { id: "adult-deo", name: "Deodorant", cost: 1.5 },
        { id: "adult-lip", name: "Lip balm", cost: 0.75 },
        { id: "adult-comb", name: "Comb", cost: 0.25 },
        { id: "adult-bottle", name: "Reusable water bottle", cost: 2.0 },
        { id: "adult-notebook", name: "Notebook & pen", cost: 1.25 },
      ],
    },
    {
      id: "children",
      name: "Children",
      icon: "children",
      blurb: "For kids in foster care, shelters, children's homes and hospitals.",
      packages: 25,
      goesTo: ["jfcs", "casa", "chn", "hope-home", "jh-allchildrens", "st-josephs"],
      items: [
        { id: "kid-plush", name: "Stuffed animal", cost: 3.0 },
        { id: "kid-coloring", name: "Coloring book", cost: 1.5 },
        { id: "kid-crayons", name: "Crayons or colored pencils", cost: 1.0 },
        { id: "kid-book", name: "Children's book", cost: 2.5 },
        { id: "kid-puzzle", name: "Small puzzle / blocks", cost: 2.0 },
        { id: "kid-stickers", name: "Stickers", cost: 0.5 },
        { id: "kid-socks", name: "Cozy socks", cost: 1.5 },
        { id: "kid-blanket", name: "Small blanket", cost: 3.0 },
      ],
    },
    {
      id: "teens",
      name: "Teens",
      icon: "teens",
      blurb: "For older foster youth and teens in care.",
      packages: 15,
      goesTo: ["camelot", "jfcs", "chn"],
      items: [
        { id: "teen-journal", name: "Journal", cost: 2.0 },
        { id: "teen-pens", name: "Pens / pencils", cost: 0.75 },
        { id: "teen-sketch", name: "Sketchbook", cost: 2.0 },
        { id: "teen-art", name: "Art supplies", cost: 2.0 },
        { id: "teen-socks", name: "Socks (or hoodie)", cost: 1.5 },
        { id: "teen-skincare", name: "Toiletry / skincare set", cost: 3.0 },
        { id: "teen-book", name: "Book", cost: 2.5 },
        { id: "teen-game", name: "Small game or gift card", cost: 1.25 },
      ],
    },
    {
      id: "seniors",
      name: "Seniors",
      icon: "seniors",
      blurb: "For residents of elder-care homes and older adults in need.",
      packages: 20,
      goesTo: ["oaks", "gulfside", "jfcs"],
      items: [
        { id: "sen-blanket", name: "Blanket", cost: 4.0 },
        { id: "sen-socks", name: "Non-slip socks", cost: 2.0 },
        { id: "sen-puzzle", name: "Large-print puzzle book", cost: 2.0 },
        { id: "sen-cards", name: "Playing cards", cost: 1.0 },
        { id: "sen-lotion", name: "Hand lotion", cost: 1.5 },
        { id: "sen-book", name: "Large-print book", cost: 3.0 },
        { id: "sen-stationery", name: "Stationery & greeting cards", cost: 1.5 },
      ],
    },
    {
      id: "cats",
      name: "Cats",
      icon: "cats",
      blurb: "Enrichment and comfort for shelter cats.",
      packages: 15,
      goesTo: ["humane", "spca", "suncoast"],
      items: [
        { id: "cat-wand", name: "Wand toy", cost: 2.0 },
        { id: "cat-scratch", name: "Scratch pad", cost: 3.0 },
        { id: "cat-crinkle", name: "Crinkle balls", cost: 1.0 },
        { id: "cat-blanket", name: "Washable blanket", cost: 4.0 },
        { id: "cat-litter", name: "Litter", cost: 5.0 },
      ],
    },
    {
      id: "dogs",
      name: "Dogs",
      icon: "dogs",
      blurb: "Toys and comfort for shelter dogs.",
      packages: 15,
      goesTo: ["humane", "spca", "suncoast"],
      items: [
        { id: "dog-chew", name: "Chew toy", cost: 2.5 },
        { id: "dog-rope", name: "Rope toy", cost: 2.0 },
        { id: "dog-blanket", name: "Washable blanket", cost: 4.0 },
        { id: "dog-plush", name: "Plush toy or ball", cost: 2.5 },
        { id: "dog-pads", name: "Puppy pads", cost: 2.5 },
        { id: "dog-brush", name: "Brush", cost: 1.5 },
      ],
    },
    {
      id: "wildlife",
      name: "Wildlife & farm animals",
      icon: "wildlife",
      blurb: "Care supplies for wildlife rehab and farm sanctuaries.",
      packages: 10,
      goesTo: ["tb-wildlife", "ladybug", "birds"],
      items: [
        { id: "wild-cleaning", name: "Cleaning materials", cost: 2.0 },
        { id: "wild-syringes", name: "Feeding syringes", cost: 1.0 },
        { id: "wild-detergent", name: "Fragrance-free laundry detergent", cost: 2.0 },
        { id: "wild-towels", name: "Towels & blankets", cost: 3.0 },
        { id: "wild-gloves", name: "Sanitary gloves", cost: 1.0 },
        { id: "wild-pads", name: "Puppy pads", cost: 1.5 },
        { id: "wild-hay", name: "Hay", cost: 2.0 },
        { id: "wild-combs", name: "Combs", cost: 0.75 },
        { id: "wild-flymask", name: "Fly mask", cost: 1.75 },
      ],
    },
  ],

  /* -------------------------------------------------------------------
     BULK ITEMS — bought once for the whole drive (not per package)
     qty = total needed (PLACEHOLDER), cost = per unit (ESTIMATE)
     ------------------------------------------------------------------- */
  bulk: [
    { id: "bulk-paper", name: "Wrapping paper (rolls)", qty: 20, cost: 3.0, goesTo: "All packages" },
    { id: "bulk-tape", name: "Tape", qty: 12, cost: 1.5, goesTo: "All packages" },
    { id: "bulk-ribbon", name: "Ribbon & bows (packs)", qty: 10, cost: 2.0, goesTo: "All packages" },
    { id: "bulk-tags", name: "Gift tags (packs)", qty: 6, cost: 2.0, goesTo: "All packages" },
    { id: "bulk-boxes", name: "Gift boxes / bags", qty: 130, cost: 0.75, goesTo: "All packages" },
    { id: "bulk-rakes", name: "Rakes", qty: 2, cost: 12.0, goesTo: "Farm sanctuaries" },
  ],

  /* -------------------------------------------------------------------
     PARTNER ORGANIZATIONS
     status: "confirmed" (said they're interested) or "contacting"
     ------------------------------------------------------------------- */
  orgs: [
    { id: "jfcs", name: "Gulf Coast JFCS", type: "Foster care & older adults", city: "Clearwater", status: "confirmed" },
    { id: "casa", name: "CASA Pinellas", type: "Domestic-violence family protection", city: "St. Petersburg", status: "confirmed" },
    { id: "humane", name: "Humane Society of Tampa Bay (Pinellas)", type: "Animal shelter", city: "Clearwater", status: "confirmed", link: "https://hstb.org/wishlist" },
    { id: "tb-wildlife", name: "Tampa Bay Wildlife Rehab", type: "Animal rescue", city: "Pinellas", status: "confirmed" },
    { id: "ladybug", name: "Ladybug Farm Sanctuary", type: "Farm animal rescue", city: "Pinellas", status: "confirmed" },
    { id: "hep", name: "Homeless Empowerment Program", type: "Homeless shelter", city: "Clearwater", status: "contacting" },
    { id: "pinellas-hope", name: "Pinellas Hope", type: "Emergency shelter for adults", city: "Clearwater", status: "contacting" },
    { id: "safe-harbor", name: "Pinellas Safe Harbor", type: "Homeless shelter", city: "Clearwater", status: "contacting" },
    { id: "chn", name: "Children's Home Network", type: "Foster care", city: "Tampa Bay", status: "contacting" },
    { id: "camelot", name: "Camelot Community Care", type: "Older foster youth", city: "Clearwater", status: "contacting" },
    { id: "hope-home", name: "Hope Children's Home", type: "Children's home", city: "Tampa Bay", status: "contacting" },
    { id: "spca", name: "SPCA Tampa Bay", type: "Animal shelter", city: "Largo", status: "contacting", link: "https://spcatampabay.org/donate/" },
    { id: "suncoast", name: "Suncoast Animal League", type: "Animal shelter", city: "Palm Harbor", status: "contacting" },
    { id: "jh-allchildrens", name: "Johns Hopkins All Children's Hospital", type: "Children's hospital", city: "St. Petersburg", status: "contacting" },
    { id: "st-josephs", name: "BayCare St. Joseph's Children's Hospital", type: "Children's hospital", city: "Tampa", status: "contacting" },
    { id: "oaks", name: "The Oaks of Clearwater", type: "Elder care", city: "Clearwater", status: "contacting" },
    { id: "gulfside", name: "Gulfside Health & Rehab", type: "Elder care", city: "Pinellas", status: "contacting" },
    { id: "birds", name: "Birds in Helping Hands", type: "Bird & wildlife rescue", city: "Pinellas", status: "contacting" },
  ],
};
