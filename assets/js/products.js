/* ==========================================================================
   SHOP SETTINGS AND PRODUCTS
   This is the only file you need to edit to change what the shop sells.

   BEFORE PUBLISHING: check every price below. The numbers are placeholders.

   To add a design:
     1. Save the picture in assets/img/ (a .webp or .jpg around 1200px wide).
     2. Copy one product block below, give it a new unique id, and change the text.

   To take payment online instead of through chat, paste a payment link
   (Stripe, PayPal, Gumroad, PayHere link, etc.) into `payLink`.
   A "Pay online" button then appears on that design's page.
   ========================================================================== */
window.SHOP = {
  currency: 'LKR',
  whatsapp: '94775648363',            // country code + number, no "+" or spaces
  email: 'bashana2006@gmail.com',
  deliveryNote: 'Bashana replies with payment details. Files are sent once payment is confirmed.',
  useNote: 'For personal use unless agreed otherwise.',

  products: [
    {
      id: 'event-day',
      series: 'Celestia 25',
      title: 'Event day',
      price: 2000,
      img: 'assets/img/celestia-today.webp',
      alt: 'Event day poster: a golden throne and crown among clouds, ringed by angels',
      format: 'Digital file, PNG',
      blurb: 'The event-day poster from the Celestia 25 campaign. A golden throne and a burning crown float in a sky of clouds, ringed by angels, with “Today is the day” set across the top.',
      payLink: ''
    },
    {
      id: 'three-days',
      series: 'Celestia 25',
      title: 'Three days to go',
      price: 2000,
      img: 'assets/img/celestia-03.webp',
      alt: 'Countdown poster, 3 days to go: a golden throne glowing between two mountain ridges',
      format: 'Digital file, PNG',
      blurb: 'Countdown poster. A golden throne glows between two mountain ridges under a low sun, with the numerals set in heavy sports lettering.',
      payLink: ''
    },
    {
      id: 'four-days',
      series: 'Celestia 25',
      title: 'Four days to go',
      price: 2000,
      img: 'assets/img/celestia-04.webp',
      alt: 'Countdown poster, 4 days to go: a stone column beside large numerals on a blue and gold sky',
      format: 'Digital file, PNG',
      blurb: 'Countdown poster. A carved stone column rises beside oversized numerals that take their colour from the sky behind them.',
      payLink: ''
    },
    {
      id: 'six-days',
      series: 'Celestia 25',
      title: 'Six days to go',
      price: 2000,
      img: 'assets/img/celestia-06.webp',
      alt: 'Countdown poster, 6 to go: a stairway rising through an ornate arch into the clouds',
      format: 'Digital file, PNG',
      blurb: 'Countdown poster. A stairway climbs through an ornate arch into a sky of clouds, with the numerals cut into the light.',
      payLink: ''
    },
    {
      id: 'two-days',
      series: 'Celestia 25',
      title: 'Two days to go',
      price: 2000,
      img: 'assets/img/celestia-02.webp',
      alt: 'Countdown poster, 2 to go: a banquet hall with a lit DJ stage behind the numerals',
      format: 'Digital file, PNG',
      blurb: 'Countdown poster. The banquet hall, its stage lit in pink and violet, sits behind cut-out numerals and an empty table.',
      payLink: ''
    },
    {
      id: 'venue-reveal',
      series: 'Celestia 25',
      title: 'Venue reveal',
      price: 2000,
      img: 'assets/img/celestia-venue.webp',
      alt: 'Venue reveal poster: a lit mansion over a night city skyline beneath flaming wings',
      format: 'Digital file, PNG',
      blurb: 'The “confirmed location” poster. A lit mansion glows over a night city skyline beneath wings of fire, in gold display lettering.',
      payLink: ''
    }
  ],

  // Made-to-order work. These open a WhatsApp enquiry instead of the cart.
  custom: [
    { name: 'Logo design and branding' },
    { name: 'Event posters and banners' },
    { name: 'Social media graphics' },
    { name: 'Event and portfolio websites' }
  ]
};
