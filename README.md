# Free CPD Finder

Find free, accredited CPD programs for Philippine professionals, for every PRC Board.

**Open it: https://riodecz317.github.io/free-cpd-finder/**

Unofficial. Not run by or affiliated with the Professional Regulation Commission (PRC). Always confirm the fee, eligibility and CPD units with the provider.

## What It Shows

- Programs on the public [PRC CPDAS list](https://cpdas.prc.gov.ph/public/index.aspx) whose fee is "FREE" or 0 and that have not ended.
- Filters for Board, who can join, format and start month, plus search. Filters are kept in the address, so a filtered view can be shared.
- A map pin on every listing that is not online: a Google map of the venue, with Get Directions and Open in Google Maps.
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

The Inter typeface is embedded under the SIL Open Font License 1.1.
