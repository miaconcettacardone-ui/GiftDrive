/* =====================================================================
   SITE CONFIG — edit everything about the drive here.
   Prices, quantities and dates below are ESTIMATES / PLACEHOLDERS.
   Change them and the whole site (totals, tables, form) updates.
   ===================================================================== */

const SITE = {
  orgName: "ProjectNEMO",
  driveName: "Holiday Gift Drive",

  // Paste your Google Apps Script web-app URL here (see README.md).
  // Until this is set, the form will not submit.
  formEndpoint: "https://script.google.com/macros/s/AKfycbyZEbiktNCKXzKGRqggFfyIigkGHQtt0jUNFiPFQByCzyqgvCScdtp_-rhtHCod0WIR_w/exec",

  // Optional: where people actually send money (PayPal, Venmo, Zeffy, GoFundMe...).
  // Shown after someone pledges money. Leave "" to hide.
  paymentLink: "https://donate.stripe.com/00w9AU3JMeBg25WdOk4AU00", // Stripe Payment Link (card, Apple Pay, Google Pay)
  paymentLabel: "Pay by card",

  // How people send money. Leave any blank to hide it. (Editable on the sheet's Settings tab.)
  venmo: "",    // Venmo username, no @
  paypalMe: "", // PayPal.me name
  zelle: "",    // Zelle email or phone
  sponsorMin: 250, // smallest gift (money, or items at estimated cost) for a business to get its logo and link on the site
  goal: 20000, // fundraising goal; anything above the lists buys extra bulk supplies
  zelleQR: "/images/zelle-qr.png", // Zelle QR code shown after a money pledge ("" to hide)
  payNote: "Please put your pledge code in the payment note so we can match it to you.",
  taxNote: "ProjectNEMO is not a registered 501(c)(3) nonprofit, so donations are not tax-deductible. Every dollar goes to the Holiday Gift Drive, and we publish what we spend.",

  contactEmail: "inquiry@projectnemo.org",

  // Online stores used for "where to buy" links (search pages for each item).
  // Keep in sync with SHOPS in google-apps-script/Code.gs.
  shops: {
    target: { name: "Target", url: "https://www.target.com/s?searchTerm=" },
    walmart: { name: "Walmart", url: "https://www.walmart.com/search?q=" },
    amazon: { name: "Amazon", url: "https://www.amazon.com/s?k=" },
    chewy: { name: "Chewy", url: "https://www.chewy.com/s?query=" },
    tractor: { name: "Tractor Supply", url: "https://www.tractorsupply.com/tsc/search/" },
  },

  // Shown at the top of the home page. A blank line (\n\n) starts a new paragraph.
  mission:
    "We collect and provide gifts and essential supplies to people and animals in need throughout the Pinellas County area. " +
    "Donations include blankets, clothing, toys, hygiene products, books and more, supporting local families, individuals experiencing homelessness, " +
    "foster youth, survivors of domestic violence, seniors, hospital patients, and animal shelters and rescues.\n\n" +
    "Before delivery, volunteers come together for a fun gift-wrapping event, where teams compete to create the most creative packages.",

  missionExtra:
    "Individual care packages are valued at approximately $15–$20 and tailored to each recipient's needs. " +
    "We also collect bulk quantities of essential supplies for shelters, wildlife rehabilitation centers and farm sanctuaries.",

  // Key dates (dateLabel overrides how the date is shown)
  timeline: [
    { date: "2026-12-13", label: "Volunteer sign-ups close", detail: "Last day to sign up to volunteer for the wrapping contest or a delivery run." },
    { date: "2026-12-14", label: "Gift-wrapping contest", detail: "Volunteers wrap every package: best wrap wins bragging rights. Mon Dec 14, 5pm to 8pm." },
    { date: "2026-12-15", label: "Item pledges close", detail: "Last day to pledge items, so there's time to shop and drop them off." },
    { date: "2026-12-16", label: "Money donations close", detail: "Last day to give money. We do the final shopping on Dec 16 and 17." },
    { date: "2026-12-17", label: "Item drop-off deadline", detail: "Last drop-off Thu Dec 17, 5pm to 7pm. Dropping off after the 14th? Please wrap your gifts if you can." },
    { date: "2026-12-18", dateLabel: "Fri–Sun, December 18–20", label: "Delivery days", detail: "Packages delivered to local families and our partner organizations." },
  ],

  // Drop-off windows item donors can choose from (times are PLACEHOLDERS)
  dropoffSlots: [
    "Tue Dec 8 · 5pm–7pm",
    "Thu Dec 10 · 5pm–7pm",
    "Sat Dec 12 · 10am–1pm",
    "Sun Dec 13 · 1pm–4pm",
    "Tue Dec 15 · 5pm–7pm",
    "Thu Dec 17 · 5pm–7pm",
  ],

  // Volunteer shifts (times are PLACEHOLDERS)
  volunteerShifts: [
    { id: "wrap", role: "wrap", label: "Gift-wrapping contest", when: "Mon Dec 14 · 5pm–8pm" },
    { id: "deliver-18", role: "deliver", label: "Delivery run", when: "Fri Dec 18 · 3pm–6pm" },
    { id: "deliver-19", role: "deliver", label: "Delivery run", when: "Sat Dec 19 · 10am–2pm" },
    { id: "deliver-20", role: "deliver", label: "Delivery run", when: "Sun Dec 20 · 10am–2pm" },
  ],

  // What each volunteer role involves (shown when someone ticks it)
  volunteerRoles: [
    { id: "wrap", label: "Wrap gifts", icon: "gift",
      detail: "Join the gift-wrapping contest: sort donations into packages, wrap and label them. Teams compete for the most creative wrap. All supplies provided." },
    { id: "deliver", label: "Deliver gifts", icon: "volunteer",
      detail: "Take packages to local families and partner organizations. You get a route and the packages for each stop. Drivers need a valid license and room for boxes; riders help carry and hand off." },
  ],

  // Where to Shop section. Store names link to Google Maps around Pinellas County.
  shopOnline: [
    { name: "Target", url: "https://www.target.com", for: "Hygiene, toys, books, blankets" },
    { name: "Walmart", url: "https://www.walmart.com", for: "Everything on the list" },
    { name: "Amazon", url: "https://www.amazon.com", for: "Bulk packs, shipped to you" },
    { name: "Chewy", url: "https://www.chewy.com", for: "Pet and bird supplies" },
    { name: "Tractor Supply", url: "https://www.tractorsupply.com", for: "Farm feed and barn supplies" },
  ],
  shopBulk: [
    { name: "DollarDays", url: "https://www.dollardays.com", for: "Blankets, socks, hygiene, toys by the case" },
    { name: "Oriental Trading", url: "https://www.orientaltrading.com", for: "Coloring books, crafts, small toys, wrapping" },
    { name: "Toys in Bulk", url: "https://toysinbulk.com", for: "Kids' toys and stocking stuffers" },
    { name: "Eros Wholesale", url: "https://eroswholesale.com", for: "Blankets, socks, underwear, hygiene kits" },
    { name: "Wholesale Sock Deals", url: "https://www.wholesalesockdeals.com", for: "Socks, underwear, hoodies" },
    { name: "D&W Sourceall", url: "https://www.dwsourceall.com", for: "Ready-made hygiene and school kits" },
    { name: "Bags in Bulk", url: "https://bagsinbulk.com", for: "Ready-made care kits and backpacks" },
  ],
  shopLocal: [
    { title: "Hygiene, socks & basics", stores: ["Dollar Tree", "Walmart", "Target", "Aldi", "Walgreens", "Ollie's Bargain Outlet"] },
    { title: "Toys, books & kids", stores: ["Five Below", "Target", "Walmart", "Barnes & Noble", "Dollar Tree"] },
    { title: "Crafts, journals & stationery", stores: ["Michaels", "Hobby Lobby", "Office Depot", "Staples", "Dollar Tree"] },
    { title: "Pet & bird supplies", stores: ["PetSmart", "Petco", "Pet Supplies Plus", "Pet Safari", "Walmart"] },
    { title: "Farm feed & barn supplies", stores: ["Tractor Supply", "Amber Glen Feed Depot", "Park Feed Store & Pet Supply"] },
    { title: "Buying in bulk", stores: ["Costco", "Sam's Club", "BJ's Wholesale Club", "Gordon Food Service Store"] },
  ],

  // "What would help most?" options on the help request form
  helpNeeds: ["Hygiene kit", "Blanket", "Warm clothes or socks", "Kids' gifts", "Baby items", "Pet supplies", "Other (say below)"],

  // Shown on the volunteer form
  serviceHoursNote: "Students and groups can earn community service hours. We'll verify your hours and sign your school or program form.",

  /* -------------------------------------------------------------------
     CARE PACKAGES & SHELTER BUNDLES
     kind:     "person" = a care package for one person
               "animal" = a supply bundle for a shelter (shared by many animals)
     packages: how many to build (PLANNING TARGET)
     cost:     estimated bulk price per unit, USD (ESTIMATE — verify before buying)
     Every package/bundle gets one of each item listed.
     brand:    suggested brand(s), shown on the donor's shopping list
     stores:   nearby stores to try (linked to Google Maps "near me")
     shops:    online stores to link (keys from `shops` above)
     ------------------------------------------------------------------- */
  categories: [
    {
      id: "adults", kind: "person", name: "Adults", icon: "adults", packages: 30,
      stores: ["Dollar Tree", "Target", "Walmart"], shops: ["target", "walmart", "amazon"],
      blurb: "Hygiene and comfort package for adults in shelters, outreach programs and family-support programs.",
      goesTo: ["families", "hep", "pinellas-hope", "safe-harbor", "jfcs", "casa"],
      items: [
        { id: "adult-blanket", name: "Fleece blanket", cost: 4.0, brand: "50×60in fleece throw (Mainstays or Room Essentials)" },
        { id: "adult-socks", name: "Pack of socks", cost: 2.0, brand: "Hanes or Fruit of the Loom crew socks" },
        { id: "adult-oral", name: "Toothbrush & toothpaste", cost: 1.25, brand: "Colgate or Crest travel kit" },
        { id: "adult-shampoo", name: "Travel-size shampoo", cost: 0.75, brand: "Suave or Dove travel size" },
        { id: "adult-bodywash", name: "Travel-size body wash", cost: 0.75, brand: "Dove or Suave travel size" },
        { id: "adult-soap", name: "Bar soap", cost: 0.5, brand: "Dove or Irish Spring" },
        { id: "adult-deo", name: "Deodorant", cost: 1.5, brand: "Degree, Dove or Old Spice" },
        { id: "adult-lip", name: "Lip balm", cost: 0.75, brand: "ChapStick or Burt's Bees" },
        { id: "adult-comb", name: "Comb", cost: 0.25 },
        { id: "adult-washcloth", name: "Washcloth", cost: 0.75, brand: "Cotton washcloth multipack" },
        { id: "adult-tissues", name: "Pocket tissues", cost: 0.5, brand: "Kleenex pocket packs" },
        { id: "adult-poncho", name: "Rain poncho", cost: 1.0, brand: "Reusable or disposable adult poncho" },
        { id: "adult-bottle", name: "Reusable water bottle", cost: 2.0, brand: "BPA-free, 16–24oz" },
        { id: "adult-notebook", name: "Notebook & pen", cost: 1.25, brand: "Composition notebook + BIC pen" },
      ],
    },
    {
      id: "kids-0-3", kind: "person", name: "Kids 0–3", icon: "baby", packages: 74,
      stores: ["Target", "Walmart", "Five Below"], shops: ["target", "walmart", "amazon"],
      blurb: "For babies and toddlers in foster care and family shelters.",
      goesTo: ["families", "jh-allchildrens", "jfcs", "casa", "chn", "hope-home"],
      items: [
        { id: "k03-toy", name: "Age-appropriate toy (0–3)", cost: 4.0, brand: "Fisher-Price, VTech or Melissa & Doug (no small parts)" },
        { id: "k03-book", name: "Board book", cost: 3.0, brand: "Any sturdy board book" },
        { id: "k03-blanket", name: "Baby blanket", cost: 4.0, brand: "Soft fleece or muslin baby blanket" },
        { id: "k03-socks", name: "Baby socks", cost: 1.5, brand: "Carter's or Gerber" },
      ],
    },
    {
      id: "kids-4-8", kind: "person", name: "Kids 4–8", icon: "children", packages: 81,
      stores: ["Dollar Tree", "Five Below", "Target", "Walmart"], shops: ["target", "walmart", "amazon"],
      blurb: "For young children in foster care, children's homes and family shelters.",
      note: "Hospitals: plush toys only if the Child Life team approves.",
      goesTo: ["families", "jfcs", "casa", "chn", "hope-home", "jh-allchildrens", "st-josephs"],
      items: [
        { id: "k48-plush", name: "Stuffed animal", cost: 3.0, brand: "New, with tags (Ty or similar)" },
        { id: "k48-coloring", name: "Coloring book", cost: 1.5, brand: "Crayola or any age 4–8 coloring book" },
        { id: "k48-crayons", name: "Crayons", cost: 1.0, brand: "Crayola 24-pack" },
        { id: "k48-book", name: "Picture book", cost: 2.5, brand: "Scholastic or Little Golden Books" },
        { id: "k48-toy", name: "Small toy (blocks, toy car or doll)", cost: 3.0, brand: "Hot Wheels, LEGO Classic, Barbie or similar" },
        { id: "k48-stickers", name: "Stickers", cost: 0.5 },
        { id: "k48-socks", name: "Cozy socks", cost: 1.5, brand: "Fuzzy or grip socks, kids' sizes" },
      ],
    },
    {
      id: "kids-9-12", kind: "person", name: "Kids 9–12", icon: "children", packages: 79,
      stores: ["Five Below", "Target", "Walmart"], shops: ["target", "walmart", "amazon"],
      blurb: "For older children in foster care, children's homes and hospitals.",
      goesTo: ["families", "jfcs", "casa", "chn", "hope-home", "jh-allchildrens", "st-josephs"],
      items: [
        { id: "k912-journal", name: "Journal", cost: 2.0, brand: "Lined journal, any style" },
        { id: "k912-pencils", name: "Colored pencils", cost: 1.5, brand: "Crayola or Prismacolor Scholar" },
        { id: "k912-book", name: "Chapter book", cost: 3.0, brand: "Popular series (Dog Man, Wimpy Kid, Magic Tree House)" },
        { id: "k912-puzzle", name: "Puzzle or card game", cost: 3.0, brand: "UNO, Phase 10 or a 300–500 piece puzzle" },
        { id: "k912-craft", name: "Craft kit", cost: 4.0, brand: "Friendship-bracelet, slime or paint kit" },
        { id: "k912-socks", name: "Cozy socks", cost: 1.5, brand: "Fuzzy socks, youth sizes" },
      ],
    },
    {
      id: "teens", kind: "person", name: "Teens 13+", icon: "teens", packages: 94,
      stores: ["Five Below", "Target", "Walmart"], shops: ["target", "walmart", "amazon"],
      blurb: "Practical gifts for teens 13 and up, including older foster youth and hospital patients up to 21 — the group most often overlooked.",
      goesTo: ["families", "jh-allchildrens", "hope-home", "camelot", "jfcs", "chn"],
      items: [
        { id: "teen-journal", name: "Journal & pens", cost: 2.75, brand: "Lined journal + gel pens" },
        { id: "teen-art", name: "Art or craft kit", cost: 3.0, brand: "Sketch kit, bracelet kit or paint-by-numbers" },
        { id: "teen-socks", name: "Socks", cost: 1.5, brand: "Hanes or Nike crew socks" },
        { id: "teen-deo", name: "Deodorant", cost: 1.5, brand: "Dove, Degree or Old Spice" },
        { id: "teen-skin", name: "Unscented moisturizer & lip balm", cost: 2.0, brand: "CeraVe or Cetaphil unscented + ChapStick" },
        { id: "teen-book", name: "Book", cost: 2.5, brand: "Popular YA paperback" },
        { id: "teen-cards", name: "Card game", cost: 1.5, brand: "UNO, Skip-Bo or Exploding Kittens" },
        { id: "teen-gift", name: "$5 gift card", cost: 5.0, brand: "Target, Amazon or Starbucks $5 gift card" },
      ],
    },
    {
      id: "seniors", kind: "person", name: "Seniors", icon: "seniors", packages: 108,
      stores: ["Dollar Tree", "Walgreens", "Walmart"], shops: ["target", "walmart", "amazon"],
      blurb: "Comfort and activity package for nursing home and elder-care residents, personalized for men and women.",
      note: "Seasons Largo: 88 personalized packages (32 for men, 56 for women). We'll check each facility's rules on socks, blankets and allergies first.",
      goesTo: ["seasons-largo", "oaks", "gulfside", "jfcs"],
      items: [
        { id: "sen-blanket", name: "Lap blanket", cost: 4.0, brand: "Soft fleece lap throw" },
        { id: "sen-socks", name: "Non-slip socks", cost: 2.0, brand: "Non-slip grip socks (hospital style)" },
        { id: "sen-puzzle", name: "Large-print puzzle or word-search book", cost: 2.0, brand: "Large-print word search or crossword book" },
        { id: "sen-cards", name: "Playing cards", cost: 1.0, brand: "Bicycle large-print playing cards" },
        { id: "sen-lotion", name: "Hand lotion", cost: 1.5, brand: "Unscented Lubriderm, Aveeno or Vaseline" },
        { id: "sen-lip", name: "Lip balm", cost: 0.75, brand: "ChapStick or Burt's Bees" },
        { id: "sen-tissues", name: "Tissues", cost: 0.5, brand: "Kleenex or Puffs" },
        { id: "sen-book", name: "Large-print book", cost: 3.0, brand: "Large-print paperback" },
        { id: "sen-stationery", name: "Stationery & greeting cards", cost: 1.5 },
      ],
    },
    {
      id: "cats", kind: "animal", name: "Cat shelter bundle", icon: "cats", packages: 15,
      stores: ["PetSmart", "Petco", "Walmart"], shops: ["chewy", "walmart", "amazon"],
      blurb: "A supply bundle shared by the cats at a shelter, not a gift for one cat.",
      goesTo: ["humane", "spca", "suncoast"],
      items: [
        { id: "cat-wand", name: "Wand toy", cost: 2.0, brand: "Feather wand (no small bells)" },
        { id: "cat-scratch", name: "Cardboard scratcher", cost: 3.0, brand: "Cardboard scratch pad" },
        { id: "cat-crinkle", name: "Crinkle balls", cost: 1.0, brand: "Crinkle ball multipack" },
        { id: "cat-toy", name: "Durable cat toy", cost: 1.5, brand: "Kong or Petstages cat toy" },
        { id: "cat-blanket", name: "Washable blanket", cost: 4.0, brand: "Fleece, not knitted" },
        { id: "cat-bowl", name: "Stainless-steel bowl", cost: 2.0, brand: "Stainless steel, small" },
      ],
    },
    {
      id: "dogs", kind: "animal", name: "Dog shelter bundle", icon: "dogs", packages: 15,
      stores: ["PetSmart", "Petco", "Walmart"], shops: ["chewy", "walmart", "amazon"],
      blurb: "A supply bundle shared by the dogs at a shelter. Mix of toy sizes and chew strengths.",
      goesTo: ["humane", "spca", "suncoast"],
      items: [
        { id: "dog-kong", name: "Durable rubber / KONG-style toy", cost: 6.0, brand: "KONG Classic or Nylabone (mix of sizes)" },
        { id: "dog-rope", name: "Rope toy", cost: 2.0, brand: "Mammoth or Frisco rope toy" },
        { id: "dog-blanket", name: "Washable blanket", cost: 4.0, brand: "Fleece, not knitted" },
        { id: "dog-bowl", name: "Stainless-steel bowl", cost: 2.5, brand: "Stainless steel, medium" },
        { id: "dog-lead", name: "Slip lead", cost: 2.0, brand: "Nylon slip lead" },
      ],
    },
  ],

  /* -------------------------------------------------------------------
     SUPPLY WISHLISTS — bought in bulk for organizations, not per package.
     qty = total needed (PLANNING QUANTITY), cost = per unit (ESTIMATE).
     Animal lists must be checked against each organization's own wishlist
     and preferred brands before buying.
     ------------------------------------------------------------------- */
  supplies: [
    {
      id: "wrap", name: "Wrapping & event supplies", icon: "scissors",
      stores: ["Dollar Tree", "Walmart", "Target"], shops: ["walmart", "target", "amazon"],
      blurb: "Everything we need to sort, wrap and label packages at the gift-wrapping event.",
      goesTo: "The gift-wrapping event",
      items: [
        { id: "wrap-paper", name: "Wrapping paper (rolls)", qty: 60, cost: 3.0 },
        { id: "wrap-bags", name: "Gift bags", qty: 40, cost: 1.0 },
        { id: "wrap-boxes", name: "Gift boxes", qty: 440, cost: 0.75 },
        { id: "wrap-tissue", name: "Tissue paper (packs)", qty: 40, cost: 1.5 },
        { id: "wrap-tape", name: "Tape (rolls)", qty: 30, cost: 1.5, brand: "Scotch" },
        { id: "wrap-ribbon", name: "Ribbon & bows (packs)", qty: 25, cost: 2.0 },
        { id: "wrap-tags", name: "Gift tags (packs of 50)", qty: 10, cost: 4.0 },
        { id: "wrap-labels", name: "Labels (packs of 50)", qty: 10, cost: 3.0 },
        { id: "wrap-scissors", name: "Scissors", qty: 8, cost: 3.0 },
        { id: "wrap-markers", name: "Permanent markers", qty: 10, cost: 1.0, brand: "Sharpie" },
        { id: "wrap-sorting", name: "Large sorting boxes", qty: 25, cost: 2.0 },
      ],
    },
    {
      id: "people", name: "Extras for people", icon: "backpack",
      stores: ["Dollar Tree", "Walmart", "Target"], shops: ["walmart", "target", "amazon"],
      blurb: "Spare essentials, bedding and clothes from Pinellas Hope's and JFCS's wishlists, so they can hand out more than the packages alone.",
      note: "Shoes and clothes: we'll get the sizes from the shelters before anyone buys.",
      goesTo: ["families", "hep", "pinellas-hope", "safe-harbor", "jfcs", "casa"],
      items: [
        { id: "ppl-bags", name: "Reusable shopping bags", qty: 50, cost: 1.0 },
        { id: "ppl-backpacks", name: "Backpacks", qty: 15, cost: 8.0 },
        { id: "ppl-sanitizer", name: "Hand sanitizer (if accepted)", qty: 20, cost: 1.0 },
        { id: "ppl-socks", name: "Extra socks (pairs)", qty: 40, cost: 1.5 },
        { id: "ppl-oral", name: "Extra toothbrush & toothpaste", qty: 40, cost: 1.25 },
        { id: "ppl-sheets", name: "Twin sheet sets", qty: 20, cost: 12.0, brand: "Mainstays or Room Essentials twin sheet set" },
        { id: "ppl-hoodies", name: "New hoodies or sweatshirts (sizes TBC)", qty: 15, cost: 10.0, brand: "Hanes or Gildan, adult S–XXL" },
        { id: "ppl-shoes", name: "New shoes (sizes TBC)", qty: 10, cost: 20.0, brand: "Sneakers or slip-resistant work shoes" },
        { id: "ppl-periods", name: "Tampons & pads (boxes)", qty: 30, cost: 6.0, brand: "Tampax, Always or Kotex" },
        { id: "ppl-pjs", name: "Adult pajamas (sizes TBC)", qty: 10, cost: 10.0 },
        { id: "ppl-kids-underwear", name: "Kids' underwear (new packs, sizes TBC)", qty: 15, cost: 6.0, brand: "Hanes or Fruit of the Loom" },
        { id: "ppl-kids-oral", name: "Kids' toothbrush & toothpaste", qty: 30, cost: 1.5, brand: "Colgate or Crest Kids" },
      ],
    },
    {
      id: "hope-needs", name: "Pinellas Hope needs list", icon: "adults",
      stores: ["Walmart", "Dollar Tree", "Target"], shops: ["walmart", "target", "amazon"],
      blurb: "From Pinellas Hope's own needs list for their 200+ adult residents. Body wash and shampoo are their most urgent need.",
      note: "New items only. They already have plenty of toothbrushes.",
      goesTo: ["pinellas-hope"],
      items: [
        { id: "hope-bodywash", name: "Body wash (full size)", qty: 30, cost: 4.0, brand: "Dove, Suave or Dial" },
        { id: "hope-shampoo", name: "Shampoo (full size)", qty: 30, cost: 4.0, brand: "Suave or VO5" },
        { id: "hope-razors", name: "Disposable razors (packs)", qty: 20, cost: 5.0, brand: "Gillette or BIC" },
        { id: "hope-deo", name: "Stick deodorant", qty: 30, cost: 2.5, brand: "Degree, Dove or Old Spice (stick)" },
        { id: "hope-shave", name: "Shaving cream", qty: 20, cost: 2.5, brand: "Barbasol" },
        { id: "hope-bugspray", name: "Bug spray", qty: 20, cost: 5.0, brand: "OFF! or Cutter" },
        { id: "hope-tarps", name: "Tarps (about 8×10 ft)", qty: 6, cost: 10.0 },
        { id: "hope-sleepingbags", name: "Sleeping bags", qty: 6, cost: 25.0 },
        { id: "hope-mats", name: "Sleeping mats", qty: 6, cost: 15.0 },
        { id: "hope-canes", name: "Walking canes (adjustable)", qty: 5, cost: 15.0 },
        { id: "hope-tableware", name: "Disposable plates, cups & utensils (packs)", qty: 10, cost: 8.0 },
      ],
    },
    {
      id: "casa-needs", name: "CASA Pinellas wishlist", icon: "heart",
      stores: ["Target", "Walmart", "Dollar Tree"], shops: ["target", "walmart", "amazon"],
      blurb: "From CASA's 2026 wishlist for domestic violence survivors and their children. New and unused items only.",
      note: "Gift cards are their top holiday need, because they let survivors choose what's best for them. Please hand gift cards to us in person.",
      goesTo: ["casa"],
      items: [
        { id: "casa-giftcard", name: "$25 gift card (Target, Walmart or Amazon)", qty: 8, cost: 25.0 },
        { id: "casa-gascard", name: "$25 gas station gift card", qty: 4, cost: 25.0 },
        { id: "casa-laundry", name: "Laundry pods", qty: 10, cost: 8.0, brand: "Tide or Gain pods" },
        { id: "casa-towels", name: "Bath towels", qty: 20, cost: 5.0 },
        { id: "casa-sheets", name: "Twin fitted sheets", qty: 10, cost: 10.0 },
        { id: "casa-women-underwear", name: "Women's underwear (packs, mixed sizes)", qty: 10, cost: 10.0, brand: "Hanes or Fruit of the Loom" },
        { id: "casa-kids-underwear", name: "Children's underwear (packs, mixed sizes)", qty: 10, cost: 8.0, brand: "Hanes or Fruit of the Loom" },
        { id: "casa-baby", name: "Baby clothes & socks", qty: 10, cost: 8.0, brand: "Carter's or Gerber" },
        { id: "casa-brushes", name: "Hairbrushes & combs", qty: 15, cost: 3.0 },
        { id: "casa-tp", name: "Toilet paper (12-roll packs)", qty: 6, cost: 9.0 },
        { id: "casa-snacks", name: "Kids' snacks (variety packs)", qty: 10, cost: 6.0 },
        { id: "casa-tableware", name: "Disposable plates, bowls, napkins & cutlery (packs)", qty: 6, cost: 8.0 },
      ],
    },
    {
      id: "shelter", name: "Animal shelter supplies", icon: "bulk",
      stores: ["PetSmart", "Walmart", "Costco"], shops: ["chewy", "walmart", "amazon"],
      blurb: "Everyday supplies dog and cat shelters go through fastest.",
      note: "SPCA Tampa Bay can't accept medical supplies, grain-free or opened food, fitted sheets or pillows. Blankets must not be knitted. We'll confirm brands (especially litter) before buying.",
      goesTo: ["humane", "spca", "suncoast"],
      items: [
        { id: "sh-litter", name: "Cat litter (bags, brand TBC)", qty: 8, cost: 8.0 },
        { id: "sh-pads", name: "Puppy pads", qty: 150, cost: 0.25, brand: "Amazon Basics or Frisco puppy pads" },
        { id: "sh-towels", name: "Washable towels", qty: 20, cost: 3.0 },
        { id: "sh-gloves", name: "Nitrile gloves (boxes)", qty: 4, cost: 8.0, brand: "Nitrile, size M/L" },
        { id: "sh-papertowels", name: "Paper towels (rolls)", qty: 20, cost: 1.0 },
        { id: "sh-trash", name: "Trash bags (boxes)", qty: 2, cost: 8.0 },
        { id: "sh-detergent", name: "Unscented laundry detergent", qty: 3, cost: 10.0, brand: "Tide Free & Gentle or All Free Clear" },
        { id: "sh-cloths", name: "Cleaning cloths", qty: 40, cost: 0.5 },
        { id: "sh-brushes", name: "Scrub brushes", qty: 6, cost: 2.0 },
        { id: "sh-spray", name: "Spray bottles", qty: 4, cost: 1.5 },
        { id: "sh-flatsheets", name: "Flat sheets (not fitted)", qty: 15, cost: 6.0 },
        { id: "sh-pillowcases", name: "Pillowcases", qty: 15, cost: 2.0 },
        { id: "sh-washcloths", name: "Washcloths", qty: 20, cost: 1.0 },
      ],
    },
    {
      id: "wildlife", name: "Wildlife rehabilitation", icon: "leaf",
      stores: ["Walmart", "Target", "Dollar Tree"], shops: ["walmart", "target", "amazon"],
      blurb: "Supplies for wildlife rehab. Species-specific and feeding equipment are left to the rehabbers.",
      note: "Items are emailed to Tampa Bay Wildlife Rehab for approval before buying.",
      goesTo: ["tb-wildlife"],
      items: [
        { id: "wl-towels", name: "Towels", qty: 20, cost: 3.0 },
        { id: "wl-fleece", name: "Fleece blankets", qty: 10, cost: 4.0 },
        { id: "wl-gloves", name: "Nitrile gloves (boxes)", qty: 3, cost: 8.0, brand: "Nitrile, size M/L" },
        { id: "wl-detergent", name: "Fragrance-free laundry detergent", qty: 3, cost: 10.0, brand: "Tide Free & Gentle or All Free Clear" },
        { id: "wl-papertowels", name: "Paper towels (rolls)", qty: 20, cost: 1.0 },
        { id: "wl-cloths", name: "Cleaning cloths", qty: 50, cost: 0.5 },
      ],
    },
    {
      id: "birds", name: "Bird rescue", icon: "feather",
      stores: ["PetSmart", "Petco", "Walmart"], shops: ["chewy", "walmart", "amazon"],
      blurb: "Matched to Birds in Helping Hands' wishlist. They go through about 25 lb of seed every two weeks.",
      note: "Patient numbers change through the year. Four bags of seed covers about two months.",
      goesTo: ["birds"],
      items: [
        { id: "bd-seed", name: "Pigeon & dove seed (25 lb bag)", qty: 4, cost: 20.0, brand: "Any pigeon & dove seed mix" },
        { id: "bd-warmers", name: "Body & hand warmers (10-packs)", qty: 5, cost: 10.0, brand: "HotHands" },
        { id: "bd-pads", name: "Puppy pads", qty: 100, cost: 0.25, brand: "Amazon Basics or Frisco puppy pads" },
      ],
    },
    {
      id: "farm", name: "Farm sanctuary", icon: "barn",
      stores: ["Tractor Supply", "Walmart", "Aldi"], shops: ["tractor", "walmart", "amazon"],
      blurb: "Ladybug Farm Sanctuary's wishlist: feed, treats, cleaning and first-aid supplies for 28 goats, 2 sheep, a pony, a donkey, a cow, 15 chickens, 12 ducks and a goose.",
      note: "Fresh produce (especially lettuce) should be bought close to delivery so it stays fresh. We'll confirm a later drop-off for it.",
      goesTo: ["ladybug"],
      items: [
        { id: "fm-goat", name: "DuMOR Goat & Sheep feed (50 lb)", qty: 4, cost: 20.0, brand: "DuMOR (Tractor Supply)" },
        { id: "fm-duck", name: "DuMOR Duck pellets (50 lb)", qty: 2, cost: 22.0, brand: "DuMOR (Tractor Supply)" },
        { id: "fm-crumbles", name: "Producer's Pride chicken crumbles (50 lb)", qty: 2, cost: 18.0, brand: "Producer's Pride (Tractor Supply)" },
        { id: "fm-corn", name: "Producer's Pride cracked corn (50 lb)", qty: 2, cost: 14.0, brand: "Producer's Pride (Tractor Supply)" },
        { id: "fm-horse", name: "Purina SmartEdge horse feed (50 lb)", qty: 2, cost: 25.0, brand: "Purina" },
        { id: "fm-birdseed", name: "Fruit & nut wild bird feed", qty: 2, cost: 12.0 },
        { id: "fm-crackers", name: "Animal crackers (tubs)", qty: 6, cost: 4.0 },
        { id: "fm-cranberries", name: "Dried cranberries (bags)", qty: 4, cost: 5.0 },
        { id: "fm-cookies", name: "Peanut butter cookies (packs)", qty: 4, cost: 4.0 },
        { id: "fm-peanuts", name: "Peanuts in the shell (bags)", qty: 4, cost: 5.0, brand: "Unsalted" },
        { id: "fm-apples", name: "Apples (3 lb bags)", qty: 6, cost: 5.0 },
        { id: "fm-carrots", name: "Carrots (5 lb bags)", qty: 6, cost: 4.0 },
        { id: "fm-lettuce", name: "Lettuce (heads)", qty: 10, cost: 2.0, brand: "Romaine or green leaf, not iceberg" },
        { id: "fm-detergent", name: "Fragrance-free laundry detergent", qty: 2, cost: 10.0, brand: "Tide Free & Gentle or All Free Clear" },
        { id: "fm-bleach", name: "Bleach (gallons)", qty: 3, cost: 5.0, brand: "Clorox" },
        { id: "fm-sos", name: "SOS pads (boxes)", qty: 3, cost: 5.0, brand: "SOS" },
        { id: "fm-vinegar", name: "White vinegar (gallons)", qty: 3, cost: 4.0 },
        { id: "fm-spray", name: "Clorox bleach spray", qty: 3, cost: 5.0, brand: "Clorox Clean-Up with Bleach" },
        { id: "fm-gauze", name: "Rolled gauze (packs)", qty: 4, cost: 6.0 },
        { id: "fm-vetwrap", name: "Vet wrap (packs)", qty: 4, cost: 10.0 },
        { id: "fm-betadine", name: "Betadine (bottles)", qty: 2, cost: 10.0, brand: "Betadine or povidone-iodine" },
      ],
    },
    {
      id: "chn-wishlist", name: "Children's Home Network toy wishlist", icon: "gift",
      stores: ["Target", "Walmart", "Five Below"], shops: ["target", "walmart", "amazon"],
      blurb: "From Children's Home Network's Christmas wish list for about 50 kids on their campus plus their foster families, newborn to 17. Gifts for teens are needed most.",
      note: "New and unwrapped only: they don't match gifts to specific kids, so please don't wrap these.",
      goesTo: ["chn"],
      items: [
        { id: "chn-speaker", name: "Bluetooth speaker (teens)", qty: 5, cost: 20.0, brand: "JBL Go or Anker Soundcore" },
        { id: "chn-makeup", name: "Makeup kit (teens)", qty: 5, cost: 12.0, brand: "e.l.f. or NYX gift set" },
        { id: "chn-bottle", name: "Insulated water bottle", qty: 6, cost: 15.0, brand: "Owala or Simple Modern" },
        { id: "chn-lights", name: "Fairy lights (bedroom)", qty: 5, cost: 8.0, brand: "Battery or USB string lights" },
        { id: "chn-beanbag", name: "Bean bag chair", qty: 2, cost: 30.0 },
        { id: "chn-action", name: "Action figure", qty: 6, cost: 12.0, brand: "Marvel, DC or FNAF" },
        { id: "chn-stem", name: "STEM kit", qty: 5, cost: 15.0, brand: "National Geographic or Snap Circuits" },
        { id: "chn-puzzle", name: "Puzzle", qty: 5, cost: 10.0, brand: "500–1000 pieces for older kids" },
        { id: "chn-rc", name: "RC car", qty: 4, cost: 20.0 },
        { id: "chn-beyblade", name: "Beyblade set", qty: 5, cost: 12.0, brand: "Beyblade X" },
        { id: "chn-squish", name: "Squishmallow", qty: 6, cost: 10.0, brand: "8–12 inch" },
        { id: "chn-doll", name: "Doll", qty: 4, cost: 12.0, brand: "Barbie or similar" },
        { id: "chn-tablet", name: "Kids' tablet", qty: 1, cost: 80.0, brand: "Amazon Fire HD 8 Kids or similar" },
        { id: "chn-giftcard", name: "$25 gift card (restaurant or Amazon)", qty: 4, cost: 25.0 },
      ],
    },
  ],

  // Thank-you list. Comes from the "Site: Thank You" tab; empty here so no
  // donor names are ever stored in the code.
  thanks: [],

  /* -------------------------------------------------------------------
     PARTNER ORGANIZATIONS
     status: "confirmed"  = agreed to receive donations and confirmed what they need
             "interested" = said yes in principle; finalizing what they need
             "contacting" = reached out / waiting to hear back
             "direct"     = we deliver ourselves, no organization in between
     ------------------------------------------------------------------- */
  orgs: [
    { id: "families", name: "Neighbors & local families in need", type: "Care package drop-offs by our volunteers", city: "Pinellas County", status: "direct",
      about: "On delivery days, our volunteers bring care packages straight to neighbors experiencing homelessness and families we know are struggling. We never publish or share their names or details." },
    { id: "jfcs", site: "https://gulfcoastjfcs.org/", name: "Gulf Coast JFCS", type: "Foster care & older adults", city: "Clearwater", status: "confirmed",
      about: "Foster care kids and older adults (40–60). Their wishlist: toiletries, blankets, pens, books, socks, pajamas, toys, underwear and oral hygiene." },
    { id: "casa", site: "https://casapinellas.org/", name: "CASA Pinellas", type: "Domestic-violence family protection", city: "St. Petersburg", status: "confirmed",
      about: "Supports about 300 domestic violence survivors this year, including about 170 children of all ages. Teens are the hardest to shop for. Walmart and Target gift cards are especially welcome, since clients get to choose for themselves. Gift ideas: LEGO, Magna-Tiles, crafts, sports gear and Bluetooth speakers. New and unwrapped only; bulk is fine.", link: "https://casapinellas.org/wishlists/2026/" },
    { id: "humane", site: "https://hstb.org/", name: "Humane Society of Tampa Bay (Pinellas)", type: "Animal shelter", city: "Clearwater", status: "confirmed", link: "https://hstb.org/wishlist" },
    { id: "tb-wildlife", name: "Tampa Bay Wildlife Rehab", type: "Wildlife rehabilitation", city: "Pinellas", status: "confirmed" },
    { id: "ladybug", site: "https://ladybugfarmsanctuary.com/", name: "Ladybug Farm Sanctuary", type: "Farm animal sanctuary", city: "Pinellas", status: "confirmed",
      about: "Home to 28 goats, 2 sheep, a pony, a donkey, a cow, 15 chickens, 12 ducks and a goose." },
    { id: "hep", site: "https://hepempowers.org/", name: "Homeless Empowerment Program", type: "Homeless shelter", city: "Clearwater", status: "contacting" },
    { id: "pinellas-hope", site: "https://pinellashope.org/", name: "Pinellas Hope", type: "Emergency shelter for adults", city: "Clearwater", status: "confirmed",
      about: "200+ adult residents, men and women. Their wishlist: shoes, twin sheets, clothes, toiletries, personal hygiene (including tampons and pads), notebooks and pens, and blankets." , link: "https://pinellashope.org/our-needs-list/" },
    { id: "safe-harbor", site: "https://pinellassheriff.gov/SafeHarbor", name: "Pinellas Safe Harbor", type: "Homeless shelter", city: "Clearwater", status: "confirmed",
      about: "260+ adult residents, men and women (no children)." },
    { id: "chn", site: "https://www.childrenshomenetwork.org/", name: "Children's Home Network", type: "Foster care & children's campus", city: "Tampa", status: "confirmed",
      about: "About 50 kids on their campus, plus foster families and programs across several counties, newborn to 17. Teens are needed most. All gifts must be new and unwrapped.",
      link: "https://www.childrenshomenetwork.org/christmasgiving" },
    { id: "camelot", site: "https://www.camelotcommunitycare.org/", name: "Camelot Community Care", type: "Older foster youth", city: "Clearwater", status: "contacting" },
    { id: "hope-home", site: "https://hopechildrenshome.org/", name: "Hope Children's Home", type: "Children's home", city: "Tampa Bay", status: "confirmed",
      about: "42 children: 5 aged 0–3, 9 aged 4–8, 11 aged 9–12 and 17 aged 13+. They'd like gifts unwrapped so they can match each gift to the right child, so we won't wrap their packages." },
    { id: "spca", site: "https://spcatampabay.org/", name: "SPCA Tampa Bay", type: "Animal shelter", city: "Largo", status: "confirmed", link: "https://spcatampabay.org/wish-list/" },
    { id: "suncoast", site: "https://www.suncoastanimalleague.org/", name: "Suncoast Animal League", type: "Animal shelter", city: "Palm Harbor", status: "confirmed", link: "https://www.suncoastanimalleague.org/wishlist" },
    { id: "birds", site: "https://birdsinhelpinghands.org/", name: "Birds in Helping Hands", type: "Bird & wildlife rescue", city: "Pinellas", status: "confirmed",
      about: "Cares for injured and orphaned birds, going through about 25 lb of seed every two weeks (patient numbers change). Needs pigeon and dove seed, body and hand warmers, and puppy pads.", link: "https://birdsinhelpinghands.org/wish-list" },
    { id: "seasons-largo", site: "https://www.seasonsalf.com/", name: "Seasons Largo", type: "Nursing home", city: "Largo", status: "confirmed",
      about: "88 residents: 32 men and 56 women. Each gets a personalized senior care package." },
    { id: "oaks", site: "https://theoaksofclearwater.com/", name: "The Oaks of Clearwater", type: "Elder care", city: "Clearwater", status: "contacting" },
    { id: "gulfside", name: "Gulfside Health & Rehab", type: "Elder care", city: "Pinellas", status: "contacting" },
    { id: "jh-allchildrens", site: "https://www.hopkinsmedicine.org/all-childrens-hospital", name: "Johns Hopkins All Children's Hospital", type: "Children's hospital · Child Life team", city: "St. Petersburg", status: "confirmed",
      about: "About 246 patients aged 0–21 (the number changes). Gifts go in boxed care packages by age (0–3, 4–8, 9–12 and 13+), each with a list of what's inside." },
    { id: "st-josephs", site: "https://baycare.org/locations/hospitals/st-josephs-childrens-hospital", name: "BayCare St. Joseph's Children's Hospital", type: "Children's hospital · Child Life team", city: "Tampa", status: "confirmed",
      about: "60 to 114 children a day, aged 0–22. Baby and teen gifts are needed most, since they're the ages donors shop for least. Brand-new toys only, unwrapped and in their original packaging.", link: "https://www.amazon.com/hz/wishlist/ls/2D1QPS2GVZBMV" },
  ],
};

export default SITE;
