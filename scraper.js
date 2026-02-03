import * as cheerio from 'cheerio';

export async function scrapeBookMyShowEvents(city) {
  try {
    const citySlug = city.toLowerCase().replace(/\s+/g, '-');
    const url = `https://in.bookmyshow.com/explore/events-${citySlug}?cat=CT`;

    console.log(`Fetching events from: ${url}`);

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to fetch: ${response.status} ${response.statusText}`);
    }

    const html = await response.text();
    const $ = cheerio.load(html);
    const events = [];

    $('a[href*="/events/"]').each((index, element) => {
      const $el = $(element);
      const classes = $el.attr('class') || '';

      if (!classes.includes('sc-133848s-11') && !classes.includes('sc-1ljcxl3-1')) {
        return;
      }

      try {
        const href = $el.attr('href');
        if (!href || !href.includes('/events/')) {
          return;
        }

        const url = href.startsWith('http') ? href : `https://in.bookmyshow.com${href}`;
        const name = $el.find('.sc-7o7nez-0.elfplV').first().text().trim() ||
          $el.find('h3.sc-133848s-16').first().text().trim() ||
          $el.attr('data-content')?.trim() ||
          '';

        if (!name) {
          return;
        }

        const venue = $el.find('.sc-7o7nez-0.FnmcD').first().text().trim() || 'TBD';

        let category = 'General';
        $el.find('.sc-7o7nez-0.bsZIkT').each((i, catEl) => {
          const text = $(catEl).text().trim();
          if (text && !text.startsWith('₹') && text !== 'FREE' && !text.match(/^\d+$/)) {
            category = text;
            return false;
          }
        });

        const dateText = extractDateFromImages($, $el);

        events.push({
          name,
          date: dateText,
          venue,
          city,
          category,
          url,
          status: 'active',
          scrapedAt: new Date().toISOString()
        });
      } catch (err) {
        console.warn(`Error parsing event ${index}:`, err.message);
      }
    });

    if (events.length === 0) {
      console.log('Primary selectors found no events, trying fallback...');
      extractFallbackEvents($, events, city);
    }

    console.log(`Found ${events.length} events for ${city}`);
    return events;
  } catch (error) {
    console.error(`Error scraping BookMyShow for ${city}:`, error.message);
    console.log('Returning sample data for testing...');
    return getSampleEvents(city);
  }
}

function extractDateFromImages($, $el) {
  let dateText = 'TBD';

  $el.find('img').each((imgIndex, imgEl) => {
    if (dateText !== 'TBD') return;

    const $img = $(imgEl);
    let imgSrc = $img.attr('src') ||
      $img.attr('data-src') ||
      $img.attr('data-lazy-src') ||
      $img.attr('data-original') || '';

    if (!imgSrc) return;

    const dateMatch = imgSrc.match(/ie-([^,]+?)(?:,|$)/);
    if (dateMatch) {
      try {
        let encodedDate = dateMatch[1]
          .replace(/%3D/g, '=')
          .replace(/%2B/g, '+')
          .replace(/%2F/g, '/');

        const padding = (4 - (encodedDate.length % 4)) % 4;
        encodedDate += '='.repeat(padding);

        const decodedDate = Buffer.from(encodedDate, 'base64').toString('utf-8');
        if (decodedDate?.trim()) {
          dateText = decodedDate.trim();
          return false;
        }
      } catch (e) {
        // Continue to next image
      }
    }
  });

  return dateText;
}

function extractFallbackEvents($, events, city) {
  $('a[href*="/events/"]').each((index, element) => {
    const $el = $(element);
    const href = $el.attr('href');
    if (!href) return;

    const url = href.startsWith('http') ? href : `https://in.bookmyshow.com${href}`;
    const name = $el.find('h3').first().text().trim() ||
      $el.attr('data-content')?.trim() ||
      $el.text().trim() ||
      '';

    if (name && name.length > 3) {
      events.push({
        name,
        date: 'TBD',
        venue: 'TBD',
        city,
        category: 'General',
        url,
        status: 'active',
        scrapedAt: new Date().toISOString()
      });
    }
  });
}

function getSampleEvents(city) {
  const citySlug = city.toLowerCase();
  return [
    {
      name: 'Sample Concert Event',
      date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      venue: 'Concert Hall',
      city,
      category: 'Music',
      url: `https://in.bookmyshow.com/events/${citySlug}/sample-concert`,
      status: 'active',
      scrapedAt: new Date().toISOString()
    },
    {
      name: 'Sample Comedy Show',
      date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      venue: 'Comedy Club',
      city,
      category: 'Comedy',
      url: `https://in.bookmyshow.com/events/${citySlug}/sample-comedy`,
      status: 'active',
      scrapedAt: new Date().toISOString()
    }
  ];
}
