// All copy, links and artwork live here. Replace with your own.
// Import only the 12 active tiles so unused assets (e.g. 1 MB PNGs) are not bundled.
import t01 from './assets/pixieset/00a-le-meridien.jpg';
import t02 from './assets/pixieset/00b-mountain-resort.jpg';
import t03 from './assets/pixieset/01-the-leela-coorg.png';
import t04 from './assets/pixieset/02-icon-of-india-leela.png';
import t05 from './assets/pixieset/04-taj-coonoor.jpg';
import t06 from './assets/pixieset/05-spa-by-jw.jpg';
import t07 from './assets/pixieset/07-timeless-weddings-taj.jpg';
import t08 from './assets/pixieset/09-wasabi-by-morimoto.jpg';
import t09 from './assets/pixieset/10-jw-marriott-sahar-food.png';
import t10 from './assets/pixieset/11-taj-exotica-andamans.png';
import t11 from './assets/pixieset/13-taj-gurugram-film.png';
import t12 from './assets/pixieset/14-moxy-bengaluru-airport.jpeg';

export const TILES = [t01, t02, t03, t04, t05, t06, t07, t08, t09, t10, t11, t12];

export const LINKS = {
  talk: 'mailto:hello@mindshiftinteractive.com',
  dribbble: 'https://www.instagram.com/mindshiftstudios',
  insta: 'https://instagram.com/mind_shifters',
  linkedin: 'https://www.youtube.com/@mindshiftstudiosindia',
  website: 'https://www.mindshiftinteractive.com',
  pixieset: 'https://mindshiftstudios.pixieset.com/',
};

// `at` = the moment (in reference-video seconds) the caption switches to this project
export const PROJECTS = [
  { at: 0, n: '01', name: 'The Leela Coorg', text: 'Brand & campaign strategy shaping positioning, media choices and the guest experience.', tile: 2 },
  { at: 10.5, n: '02', name: 'JW Marriott Golfshire', text: 'Dining and stay campaigns delivering 3M impressions and 32% conversions.', tile: 5 },
  { at: 11.2, n: '03', name: 'The Taj Mahal Palace', text: 'Digital, social and reputation strategy rooted in heritage and culinary craft.', tile: 7 },
  { at: 11.65, n: '04', name: 'Icon of India', text: 'Editorial campaign storytelling for The Leela — Princess Gauravi Kumari.', tile: 3 },
  { at: 12.75, n: '05', name: 'Taj Coonoor', text: 'Destination and architecture photography capturing the setting and guest journey.', tile: 4 },
  { at: 13.75, n: '06', name: 'Timeless Weddings by Taj', text: 'Integrated campaign creative celebrating heritage venues and guest moments.', tile: 6 },
];
