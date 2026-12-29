# Free CPD Finder

Find free, accredited CPD programs for Philippine professionals, for every PRC Board.

**Open it: https://riodecz317.github.io/free-cpd-finder/**

Unofficial. Not run by or affiliated with the Professional Regulation Commission (PRC). Always confirm the fee, eligibility and CPD units with the provider.

## What It Shows

- Programs on the public [PRC CPDAS list](https://cpdas.prc.gov.ph/public/index.aspx) whose fee is "FREE" or 0 and that have not ended.
- Filters for Board, who can join, format and start month, plus search. Filters are kept in the address, so a filtered view can be shared.
- A Status label on every listing: green Upcoming, orange Ongoing, red when it ends within 2 days.
- A DOH or DOH Hospital badge, with a Run By filter, matched by provider name against [DOH's own hospital list](https://sites.google.com/view/doh-hfdb/facilities).
- A map pin on every listing that is not online: a Google map of the venue, with Get Directions and Open in Google Maps.
- The next three programs to start under your filters, with the range of units when a program is accredited for several Boards.
- Copy to Excel or email, and CSV export.

`index.html` is one self-contained file: save it and it works offline with the list as of that day (maps need the internet).

## How It Stays Current

A GitHub Actions job runs daily (`.github/workflows/refresh.yml`):

1. `crawler/crawl.py` reads the 1,000 newest CPDAS records, two requests at a time, and merges the free ones into `data/programs.json`.
2. `crawler/embed.py` writes that data into `index.html`.
3. The site is published to GitHub Pages.

If CPDAS can't be read, the previous list stays up and the page warns once it is more than three days old. For a deeper scan, run the workflow by hand with a larger row count.

## Limits

- CPDAS program pages often show a blank fee for programs its main list marks "FREE".
- Online or in person is worked out from the venue text.
- Map pins come from searching Google Maps for the venue text, so they can be wrong. If a listing names only a room, the map shows the provider; if it names only a city, the map shows the area. Google receives the search only when someone opens a map.
- Programs filed long ago, or changed or cancelled after filing, can be missed.

## Run It Yourself

Python 3.9 or later, no packages:

```
python -I crawler/crawl.py --rows 1000
python -I crawler/embed.py
```

The Inter and Source Serif 4 typefaces are embedded under the SIL Open Font License 1.1.

## Photos

All embedded photos are CC0 or public domain.

| Photo | By | Source |
|---|---|---|
| Lecture hall | cogdogblog | https://www.flickr.com/photos/37996646802@N01/6288971 |
| Classroom | cogdogblog | https://www.flickr.com/photos/37996646802@N01/2568091979 |
| Makati skyline | Red marquis | https://commons.wikimedia.org/w/index.php?curid=18306427 |
| Auditorium | w_lemay | https://www.flickr.com/photos/59081381@N03/48955161917 |
| Meeting room | YellowstoneNPS | https://www.flickr.com/photos/80223459@N05/9396306426 |
| Laptop and mug | Parker Byrd | https://commons.wikimedia.org/wiki/File:Mobile_developer_at_work_(Unsplash).jpg |
| Laptop in an office | Bench Accounting | https://commons.wikimedia.org/wiki/File:Man_at_a_laptop_in_an_office_(Unsplash).jpg |
| Laptop outdoors | Alejandro Escamilla | https://commons.wikimedia.org/wiki/File:Working_on_a_laptop_outdoors_(Unsplash).jpg |

## Visit Counts

The live page counts visits and button clicks with [GoatCounter](https://www.goatcounter.com): no cookies, and no filters, search text or program names are sent. Copies opened from disk are never counted. If you reuse this page, change or remove the `GC` address in `index.html`. To leave your own browser out, open the site once with `#toggle-goatcounter` at the end of the address.

## Poster and Video Ad

In `promo/`: a 30-second ad (MP4) and a poster (PNG and A3 PDF). Programs shown in them are examples and may have ended.

Ad music: "Carefree" by Kevin MacLeod (incompetech.com), licensed under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Skyline photo: Red marquis, CC0. The map in the ad is an illustration.
