/* iFalmouth Transportation: ONE place to change business details and payment links.
   Everything marked PLACEHOLDER must be confirmed by James before launch. */
window.IFAL = {
  phoneDisplay: '(508) 555-0123',      /* PLACEHOLDER: fictional 555 number. Replace with the real dispatch line. */
  phoneTel: '+15085550123',            /* PLACEHOLDER: same number in +1 format for tap-to-call */
  smsTel: '+15085550123',              /* PLACEHOLDER: number that accepts texts */
  hours: 'Mon–Sat 6 AM–8 PM · Sundays & early hospital trips by reservation', /* PLACEHOLDER hours */
  bookAhead: 'Book at least 24 hours ahead when you can. Same-day rides when a driver is free.',

  /* Square: same pattern as capeislandcafe.com (one payment link, customer enters the confirmed fare).
     INTERIM: this is the Cape Island Café catering payment link (square.link/u/9xzoenw8), used because James asked
     to use the café's Square link. Replace with an "iFalmouth Ride Payment" custom-amount link when Square bot creates it. */
  payUrl: 'https://square.link/u/9xzoenw8',
  payIsInterim: true,
  /* Optional exact Square links per ride (key = route id in assets/data.js, e.g. 'coa-fhosp'). Empty = use payUrl. */
  routePayLinks: {},

  /* Supabase (shared "james-sites" project). Publishable key is public-safe; tables are insert-only for the public. */
  supabaseUrl: 'https://oiousqgzqcjanikglkxl.supabase.co',
  supabaseKey: 'sb_publishable_IJHa5taHcttV2DSZq45fWQ_bVbRDbA2'
};
