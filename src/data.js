// Images are the project's own full artwork (not Behance's cropped covers),
// with their real pixel sizes so the layout never shifts or crops.
const G = 'https://www.behance.net/gallery/';
const M = 'https://mir-s3-cdn-cf.behance.net/project_modules/';
const yt = (id) => ({ type: 'youtube', id });
const vimeo = (id) => ({ type: 'vimeo', id });

export const featured = {
  url: G + '259299211/Vaseline-Gluta-Hya-3D-Product-CGI-AI-TVC-Concept',
  img: 'https://i.ytimg.com/vi/VjWciL084yQ/maxresdefault.jpg', w: 1280, h: 720,
  title: 'Vaseline Gluta-Hya',
  sub: '3D product CGI & AI TVC concept',
  tags: ['Blender', 'Substance', 'AI video'],
  video: yt('VjWciL084yQ'),
};

// Posters, social ads and packaging
export const print = [
  { url: G + '249115441/Ai-Social-Media-Poster-Design', img: M + 'max_1200_webp/848036249115441.6a00f6b9572a0.jpg', w: 1024, h: 1536, title: 'AI Social Poster', sub: 'Social media' },
  { url: G + '249114913/Can-Packing-Design', img: M + '1400_webp/2dc5fd249114913.6a00f2ff1e439.jpg', w: 1400, h: 1400, title: 'Can Packaging', sub: 'Packaging' },
  { url: G + '249114173/Burger-Poster-Design', img: M + 'max_1200_webp/61cfb1249114173.6a00ee015bbd9.jpg', w: 1000, h: 1600, title: 'Burger', sub: 'Poster' },
  { url: G + '249115625/Bangla-Typography-Design', img: M + '1400_webp/83af65249115625.6a00f8156ff1a.jpg', w: 1400, h: 1400, title: 'Bangla Typography', sub: 'Lettering' },
  { url: G + '249114253/Black-Friday-Poster-design', img: M + 'max_1200_webp/4e46ad249114253.6a00ee6881459.jpg', w: 1000, h: 1400, title: 'Black Friday', sub: 'Poster' },
  { url: G + '249115151/Coffe-Soft-Packaging-Design', img: M + '1400_webp/da3523249115151.6a00f48f40fe0.jpg', w: 1400, h: 1400, title: 'Coffee Soft Pack', sub: 'Packaging' },
  { url: G + '249114635/AI-Can-Social-Media-Ads-design', img: M + 'fs_webp/70ddd6249114635.6a00f11f6491a.jpg', w: 1200, h: 670, title: 'Can Ads', sub: 'Social media' },
  { url: G + '249115349/Fast-Food-Poster-Design', img: M + 'max_3840_webp/3002b8249115349.6a00f6132a4f6.jpg', w: 1400, h: 1812, title: 'Fast Food', sub: 'Poster' },
  { url: G + '249114077/independence-day-poster-Design', img: M + 'max_1200_webp/2ea679249114077.6a00ed65458eb.jpg', w: 1000, h: 1000, title: 'Independence Day', sub: 'Poster' },
];

// 3D and motion
export const three = [
  { url: G + '259299211/Vaseline-Gluta-Hya-3D-Product-CGI-AI-TVC-Concept', img: 'https://i.ytimg.com/vi/oSO-FzOyoTo/maxresdefault.jpg', w: 1280, h: 720, title: 'Vaseline Product Film', sub: '3D product animation', video: yt('oSO-FzOyoTo') },
  { url: G + '247411549/3D-Prop-Artist-Motion-Designer-Showreel-2026', img: 'https://mir-s3-cdn-cf.behance.net/projects/808/b7ef32247411549.Y3JvcCw4MDgsNjMyLDAsMA.jpg', w: 808, h: 632, title: 'Showreel 2026', sub: '3D props & motion' },
  { url: G + '243094289/lantern-3D-Model', img: M + 'max_3840_webp/7dd9de243094289.697a5725dbfc4.jpg', w: 1400, h: 1400, title: 'Vintage Lantern', sub: 'Product render' },
  { url: G + '235516181/Sci-fi-Fighter-space-ship', img: M + 'max_3840_webp/23b3b7235516181.6979b74ec2b46.png', w: 1400, h: 787, title: 'Sci-fi Fighter', sub: 'Hard surface' },
  { url: G + '243097079/3D-Old-Room-Enviroment-Design', img: M + 'fs_webp/81adfb243097079.697a61d3b67ca.jpg', w: 1400, h: 788, title: 'Old Room', sub: 'Environment' },
  { url: G + '243097413/Fantasy-War-Hammer-3D-Model', img: M + 'max_3840_webp/c54eaf243097413.697a636626d19.jpg', w: 1400, h: 788, title: 'War Hammer', sub: 'Game prop' },
  { url: G + '235516835/3D-Motion-Title-Animation', img: M + 'fs_webp/06a5c9235516835.68d9079eaf1d3.png', w: 1200, h: 675, title: 'Motion Title', sub: '3D animation', video: vimeo('1122621519') },
  { url: G + '243095731/Guitar-3D-Model', img: M + 'max_3840_webp/af3e1a243095731.697a5cac4c308.jpg', w: 1400, h: 1400, title: 'Guitar', sub: 'Product render' },
  { url: G + '243096499/Assault-Rifle-AK-47-3D-Model', img: M + 'fs_webp/0231dc243096499.697a5fa0baa92.jpg', w: 1400, h: 788, title: 'AK-47', sub: 'Game prop' },
  { url: G + '247410589/3D-Prop-Art-Motion-Design-Portfolio', img: 'https://mir-s3-cdn-cf.behance.net/projects/808/f1d087247410589.Y3JvcCw4MDgsNjMyLDAsMA.jpg', w: 808, h: 632, title: 'Prop Art Book', sub: '3D portfolio' },
];

export const all = [{ ...featured, sub: 'CGI / AI' }, ...print, ...three];
// Only videos that still play are marked (Showreel, Lantern, Sci-fi and Guitar YouTube uploads were removed).

export function embedUrl(v) {
  return v.type === 'youtube'
    ? `https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`
    : `https://player.vimeo.com/video/${v.id}?autoplay=1&title=0&byline=0&portrait=0`;
}
