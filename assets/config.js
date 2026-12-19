/* Cape Island Transport: ONE place to change business details and payment links.
   Everything marked PLACEHOLDER must be confirmed by James before launch. */
window.IFAL = {
  phoneDisplay: '(774) 247-5263',      /* Real Cape Island line (set Dec 17, 2026) */
  phoneTel: '+17742475263',            /* same number in +1 format for tap-to-call */
  smsTel: '+17742475263',              /* number that accepts texts (confirm this line takes SMS) */
  /* LOGO: one place. Default is img/logo.svg (white wave crest on a navy square). To swap the logo, either replace
     img/logo.svg with it (same file name, nothing else to change) or drop in img/logo.png and set logoSrc: 'img/logo.png'. */
  logoSrc: 'img/logo.svg',
  hours: 'Mon–Sat 6 AM–8 PM · Sundays & early hospital trips by reservation', /* PLACEHOLDER hours */
  bookAhead: 'Book at least 24 hours ahead when you can. Same-day rides when a driver is free.',

  /* Square: same pattern as capeislandcafe.com (one payment link, customer enters the confirmed fare).
     INTERIM: this is the Cape Island Café catering payment link (square.link/u/9xzoenw8), used because James asked
     to use the café's Square link. Replace with a "Cape Island Transport Ride Payment" custom-amount link when Square bot creates it. */
  payUrl: 'https://square.link/u/9xzoenw8',
  payIsInterim: true,
  /* Optional exact Square links per ride (key = route id in assets/data.js, e.g. 'coa-fhosp'). Empty = use payUrl. */
  routePayLinks: {},

  /* Supabase (shared "james-sites" project). Publishable key is public-safe; tables are insert-only for the public. */
  supabaseUrl: 'https://oiousqgzqcjanikglkxl.supabase.co',
  supabaseKey: 'sb_publishable_IJHa5taHcttV2DSZq45fWQ_bVbRDbA2'
};
