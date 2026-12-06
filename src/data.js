const G = 'https://www.behance.net/gallery/';
const I = 'https://mir-s3-cdn-cf.behance.net/projects/808/';

export const featured = {
  url: G + '259299211/Vaseline-Gluta-Hya-3D-Product-CGI-AI-TVC-Concept',
  img: I + '601f6d259299211.Y3JvcCwxNDAwLDEwOTUsMCwxNTI.png',
  title: 'Vaseline Gluta-Hya',
  sub: '3D product CGI & AI TVC concept',
  tags: ['Blender', 'Substance', 'AI video'],
};

// Posters, social ads and packaging
export const print = [
  { url: G + '249115441/Ai-Social-Media-Poster-Design', img: I + 'e108e1249115441.Y3JvcCwxMDI0LDgwMCwwLDExOQ.jpg', title: 'AI Social Poster', sub: 'Social media' },
  { url: G + '249114913/Can-Packing-Design', img: I + '2c4892249114913.Y3JvcCwxMjU0LDk4MCwwLDE0Mg.png', title: 'Can Packaging', sub: 'Packaging' },
  { url: G + '249114173/Burger-Poster-Design', img: I + '95aecd249114173.Y3JvcCw5OTksNzgyLDAsOTk.jpg', title: 'Burger', sub: 'Poster' },
  { url: G + '249115625/Bangla-Typography-Design', img: I + '220594249115625.Y3JvcCwxNDAwLDEwOTUsMCwxNTI.jpg', title: 'Bangla Typography', sub: 'Lettering' },
  { url: G + '249114253/Black-Friday-Poster-design', img: I + '59c233249114253.Y3JvcCw5OTksNzgyLDAsMzA5.jpg', title: 'Black Friday', sub: 'Poster' },
  { url: G + '249115151/Coffe-Soft-Packaging-Design', img: I + '09303b249115151.Y3JvcCwxMjU0LDk4MCwwLDEzNg.png', title: 'Coffee Soft Pack', sub: 'Packaging' },
  { url: G + '249114635/AI-Can-Social-Media-Ads-design', img: I + '1f1dcb249114635.Y3JvcCw5ODEsNzY4LDE5Niww.jpg', title: 'Can Ads', sub: 'Social media' },
  { url: G + '249115349/Fast-Food-Poster-Design', img: I + '9dc111249115349.Y3JvcCwyNTUwLDE5OTQsMCwyMzk.jpg', title: 'Fast Food', sub: 'Poster' },
  { url: G + '249114077/independence-day-poster-Design', img: I + 'dab039249114077.Y3JvcCw5OTksNzgyLDAsMTA4.jpg', title: 'Independence Day', sub: 'Poster' },
];

// 3D and motion
export const three = [
  { url: G + '247411549/3D-Prop-Artist-Motion-Designer-Showreel-2026', img: I + 'b7ef32247411549.Y3JvcCw4MDgsNjMyLDAsMA.jpg', title: 'Showreel 2026', sub: '3D props & motion' },
  { url: G + '243094289/lantern-3D-Model', img: I + '5e1105243094289.Y3JvcCw0MDk2LDMyMDMsMCw0NDY.jpg', title: 'Vintage Lantern', sub: 'Product render' },
  { url: G + '235516181/Sci-fi-Fighter-space-ship', img: I + '4b30de235516181.Y3JvcCwyNzYxLDIxNjAsODIwLDA.png', title: 'Sci-fi Fighter', sub: 'Hard surface' },
  { url: G + '243097079/3D-Old-Room-Enviroment-Design', img: I + 'c80dfc243097079.Y3JvcCwxMzgwLDEwODAsMjcwLDA.jpg', title: 'Old Room', sub: 'Environment' },
  { url: G + '243097413/Fantasy-War-Hammer-3D-Model', img: I + '0c5bf8243097413.Y3JvcCwyNzYxLDIxNjAsNTQwLDA.jpg', title: 'War Hammer', sub: 'Game prop' },
  { url: G + '235516835/3D-Motion-Title-Animation', img: I + 'a76dd4235516835.Y3JvcCw5MjAsNzIwLDE4MCww.png', title: 'Motion Title', sub: '3D animation' },
  { url: G + '243095731/Guitar-3D-Model', img: I + '29e37b243095731.Y3JvcCw0MDk2LDMyMDMsMCw0NDY.jpg', title: 'Guitar', sub: 'Product render' },
  { url: G + '243096499/Assault-Rifle-AK-47-3D-Model', img: I + '64bb31243096499.Y3JvcCwxMzgwLDEwODAsMjcwLDA.jpg', title: 'AK-47', sub: 'Game prop' },
  { url: G + '247410589/3D-Prop-Art-Motion-Design-Portfolio', img: I + 'f1d087247410589.Y3JvcCw4MDgsNjMyLDAsMA.jpg', title: 'Prop Art Book', sub: '3D portfolio' },
];

export const all = [
  { ...featured, sub: 'CGI / AI' },
  ...print,
  ...three,
];
