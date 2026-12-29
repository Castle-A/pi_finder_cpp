/**
 * Cities: latitude, longitude, and the name in German, English and French. One name if all agree.
 * The famous ones come first. Those from Bonn on only help where no two of the others fit.
 */
const CITIES = `52.52 13.41 Berlin|53.55 9.99 Hamburg,Hamburg,Hambourg|48.14 11.58 München,Munich,Munich|50.94 6.96 Köln,Cologne,Cologne|51.23 6.78 Düsseldorf|50.11 8.68 Frankfurt,Frankfurt,Francfort
48.86 2.35 Paris|45.76 4.84 Lyon|43.30 5.37 Marseille|43.70 7.27 Nizza,Nice,Nice|51.51 -0.13 London,London,Londres|53.48 -2.24 Manchester|53.41 -2.98 Liverpool|55.95 -3.19 Edinburgh,Edinburgh,Édimbourg|53.35 -6.26 Dublin
50.85 4.35 Brüssel,Brussels,Bruxelles|51.22 4.40 Antwerpen,Antwerp,Anvers|52.37 4.90 Amsterdam|51.92 4.48 Rotterdam|46.20 6.14 Genf,Geneva,Genève|47.38 8.54 Zürich,Zurich,Zurich|45.46 9.19 Mailand,Milan,Milan|45.07 7.69 Turin
45.44 12.33 Venedig,Venice,Venise|43.77 11.26 Florenz,Florence,Florence|43.72 10.40 Pisa,Pisa,Pise|41.90 12.50 Rom,Rome,Rome|40.85 14.27 Neapel,Naples,Naples|48.21 16.37 Wien,Vienna,Vienne|48.15 17.11 Bratislava|47.50 19.04 Budapest|50.08 14.44 Prag,Prague,Prague
52.23 21.01 Warschau,Warsaw,Varsovie|55.68 12.57 Kopenhagen,Copenhagen,Copenhague|55.60 13.00 Malmö|59.33 18.07 Stockholm|59.91 10.75 Oslo|60.17 24.94 Helsinki|59.44 24.75 Tallinn|64.15 -21.94 Reykjavik
40.42 -3.70 Madrid|41.39 2.17 Barcelona,Barcelona,Barcelone|38.72 -9.14 Lissabon,Lisbon,Lisbonne|41.16 -8.63 Porto|37.39 -5.98 Sevilla,Seville,Séville|37.98 23.73 Athen,Athens,Athènes|41.01 28.98 Istanbul
33.57 -7.59 Casablanca|31.63 -8.00 Marrakesch,Marrakesh,Marrakech|34.02 -6.83 Rabat|36.75 3.06 Algier,Algiers,Alger|36.81 10.18 Tunis|30.04 31.24 Kairo,Cairo,Le Caire|31.20 29.92 Alexandria,Alexandria,Alexandrie|14.69 -17.45 Dakar
5.36 -4.01 Abidjan|5.60 -0.19 Accra|6.13 1.22 Lomé|6.37 2.43 Cotonou|6.52 3.38 Lagos|-1.29 36.82 Nairobi|-33.92 18.42 Kapstadt,Cape Town,Le Cap|-26.20 28.05 Johannesburg
25.20 55.27 Dubai,Dubai,Dubaï|24.45 54.38 Abu Dhabi,Abu Dhabi,Abou Dabi|28.61 77.21 Delhi|19.08 72.88 Mumbai|13.76 100.50 Bangkok|1.35 103.82 Singapur,Singapore,Singapour|22.32 114.17 Hongkong,Hong Kong,Hong Kong
39.90 116.41 Peking,Beijing,Pékin|31.23 121.47 Shanghai|37.57 126.98 Seoul,Seoul,Séoul|35.68 139.69 Tokio,Tokyo,Tokyo|35.44 139.64 Yokohama|34.69 135.50 Osaka|35.01 135.77 Kyoto|-33.87 151.21 Sydney|-37.81 144.96 Melbourne
40.71 -74.01 New York|39.95 -75.17 Philadelphia,Philadelphia,Philadelphie|38.91 -77.04 Washington|42.36 -71.06 Boston|45.50 -73.57 Montreal,Montreal,Montréal|43.65 -79.38 Toronto|41.88 -87.63 Chicago|25.76 -80.19 Miami
34.05 -118.24 Los Angeles|32.72 -117.16 San Diego|37.77 -122.42 San Francisco|36.17 -115.14 Las Vegas|47.61 -122.33 Seattle|49.28 -123.12 Vancouver|19.43 -99.13 Mexiko-Stadt,Mexico City,Mexico
-22.91 -43.17 Rio de Janeiro|-23.55 -46.63 São Paulo|-34.60 -58.38 Buenos Aires|-34.90 -56.16 Montevideo|-12.05 -77.04 Lima|4.71 -74.07 Bogotá,Bogotá,Bogota
50.73 7.10 Bonn|52.40 13.06 Potsdam|51.34 12.37 Leipzig|51.05 13.74 Dresden,Dresden,Dresde|48.78 9.18 Stuttgart|49.41 8.69 Heidelberg|49.45 11.08 Nürnberg,Nuremberg,Nuremberg|53.08 8.80 Bremen,Bremen,Brême|47.80 13.05 Salzburg,Salzburg,Salzbourg
46.95 7.45 Bern,Bern,Berne|47.56 7.59 Basel,Basel,Bâle|48.58 7.75 Straßburg,Strasbourg,Strasbourg|49.61 6.13 Luxemburg,Luxembourg,Luxembourg|50.63 3.06 Lille|48.80 2.12 Versailles|43.55 7.01 Cannes|43.73 7.42 Monaco|43.95 4.81 Avignon|44.84 -0.58 Bordeaux|43.60 1.44 Toulouse
51.21 3.22 Brügge,Bruges,Bruges|52.09 5.12 Utrecht|52.08 4.31 Den Haag,The Hague,La Haye|51.75 -1.26 Oxford|52.21 0.12 Cambridge|51.45 -2.59 Bristol|44.49 11.34 Bologna,Bologna,Bologne|45.44 10.99 Verona,Verona,Vérone|34.69 135.20 Kobe,Kobe,Kobé`
  .split(/[|\n]/)
  .map((entry) => {
    const [, lat, lon, names] = /^(\S+) (\S+) (.+)$/.exec(entry);
    const [de, en = de, fr = de] = names.split(",");
    return { lat: Number(lat), lon: Number(lon), de, en, fr };
  });

const FAMOUS = CITIES.slice(0, CITIES.findIndex(({ de }) => de === "Bonn"));
const RADIUS = 6371, NEAR = 0.05; // kilometres, and how far off a comparison may be: five per cent
const radians = (degrees) => (degrees * Math.PI) / 180;

/** As the crow flies, in kilometres. */
export function between(a, b) {
  const up = Math.sin(radians(b.lat - a.lat) / 2) ** 2;
  const along = Math.sin(radians(b.lon - a.lon) / 2) ** 2;
  return 2 * RADIUS * Math.asin(Math.sqrt(up + Math.cos(radians(a.lat)) * Math.cos(radians(b.lat)) * along));
}

const known = new Map();
/**
 * Two cities about as far apart as `digits` digits of one centimetre each, by chance among the famous ones that fit, or null.
 * The same length keeps its cities during a visit, so that the page and the pictures agree.
 */
export function citiesFor(digits) {
  if (known.has(digits)) return known.get(digits);
  const fit = (cities) => cities.flatMap((a, i) => cities.slice(i + 1).filter((b) => Math.abs(between(a, b) / (digits / 100_000) - 1) <= NEAR).map((b) => [a, b]));
  const famous = fit(FAMOUS), fitting = famous.length ? famous : fit(CITIES);
  const pair = fitting.length ? fitting[Math.floor(Math.random() * fitting.length)] : null;
  known.set(digits, pair);
  return pair;
}
