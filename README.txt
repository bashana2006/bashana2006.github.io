Bashana Mihindupriya, portfolio

Deploy (GitHub Pages)
  1. Put everything in this folder at the root of the Bashana2006.github.io repository
     (index.html must sit at the top level).
  2. Commit and push. The site is plain HTML, CSS and JS: no build step, no CDN, works offline.

Edit
  - CV file: replace assets/files/Bashana-Mihindupriya-CV.pdf (keep the same file name).
  - Text: everything is in index.html.
  - Photography gallery: add a <figure class="ph"> block in the #photography section.
  - Celestia 25 strip / another project strip: copy a <figure class="frame"> block.
  - Keep photos black and white at all times: in assets/css/style.css set --photo-reveal: 0;
  - Colours and fonts: variables at the top of assets/css/style.css.

Shop (shop.html)
  - Everything the shop sells and its settings are in assets/js/products.js. Edit that one file.
  - CHECK THE PRICES before publishing: the numbers in products.js are placeholders.
  - Orders: the cart turns into a prefilled WhatsApp message (or email) to the number and address in products.js.
    There is no server, so payment and file delivery are handled by you in the chat.
  - To take payment online, paste a payment link (Stripe, PayPal, Gumroad, etc.) into `payLink` for a design:
    a "Pay online" button appears on that design's page.
  - Add a design: save the picture in assets/img/ and copy a product block in products.js.
  - Made-to-order rows ("Quote on request") are the `custom` list in products.js.
  - The posters carry the Celestia 25 and Salon Highly logos. Confirm you may sell them, or add logo-free versions.
