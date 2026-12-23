# Project editing rules
- Preserve link records, their order, icons, images, and destinations when changing identity or SEO; these are managed separately in the public data store, so metadata must read actual destinations rather than duplicate or guess them.
- Keep public identity and crawl metadata in the homepage route, with only shared defaults in the root route; this prevents duplicate canonical URLs and incorrect social previews.
- Netlify is the public canonical host; keep crawl URLs pointed to the Netlify site so indexes do not attribute pages to a preview host.
- Keep the PNG, Apple touch icon, and root ICO derived from the same current portrait so browsers and crawlers show consistent identity.
- Keep public-page motion compositor-friendly, disable continuous background animation on touch devices, and avoid bulk photo-theme preloads or scroll-blocking loaders; this keeps mobile interaction lightweight.
- Coordinate FAQ selection in the homepage while each answer retains its closing animation before hiding; this ensures single-open behavior without abrupt collapse.
