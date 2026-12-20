# SEO update - 21 Dec 2026
Only <head> tags, sitemap.xml and robots.txt changed. The <body> of every edited page is byte-identical
to the original (prices, photos, buttons, theme untouched).

Copy these files into the repo root, keeping the same folder paths, then commit.

1. sitemap.xml - 406 valid URLs, now every URL has <lastmod> (was 86 of 406). No broken/noindex/non-canonical URLs.
2. robots.txt - one Sitemap line (sitemap.xml).
3. Eternity_Call_Login / Playlist / One_Refresh_Button .html - noindex,nofollow (private app pages, were indexable).
4. pilot-preview/*.html (6) - noindex,follow (duplicates of the real photo booth pages, were indexable).
5. services/index.html, hindi/index.html, telugu/index.html - matching hreflang set (en-IN, hi-IN, te-IN, x-default).
6. index.html (home) - og:image, og:locale, twitter card; schema type is now Organization + LocalBusiness (same data).
