// Case Vale das Montanhas Residencial — Edifica Real (Figma: [BAL] Novo Site › "Projeto - Edifica Real", node 762:825)
// Medidas em px do frame de 1920 do Figma (viram "u" no CSS).

const img = (file) => `/img/cases/vale-das-montanhas/${file}`

export const VALE = {
  slug: 'vale-das-montanhas',
  name: 'Vale das Montanhas',
  hero: {
    src: img('hero.jpg'),
    alt: 'Key visual Vale das Montanhas Residencial: onde a sofisticação encontra a serenidade das montanhas. 69 m² a 147 m², 2 dorms, 1 suíte',
  },
  intro: { top: 126, h: 506, textX: 548 },
  conceito: {
    title: ['Onde a sofisticação encontra a serenidade das montanhas'],
    titleWidth: 396,
    text: [
      'Na Estrada dos Bandeirantes, em Vargem Pequena, você vive em uma localização que une praticidade e qualidade de vida. Com fácil acesso aos principais eixos da região, comércio, serviços e lazer, sua rotina ganha mais mobilidade e conveniência todos os dias.',
    ],
    textWidth: 269,
  },
  feito: {
    title: ['Campanha', 'e enxoval completo'],
    columns: [
      { width: 187, gap: 0, bullets: { dot: img('dot.svg') }, items: ['Key Visual', 'Identidade Visual', 'Vídeo Conceito'] },
      { width: 191, gap: 0, bullets: { dot: img('dot.svg') }, items: ['Book', 'Landing Page', 'Campanha de Tráfego Pago'] },
    ],
  },
  alinhamento: 'title',
  // vídeo conceito: preenchimento de vídeo no Figma (não exportável). Informe o ID do YouTube para a faixa aparecer.
  video: { youtube: null, src: null, poster: null },
  book: { src: img('book.jpg'), alt: 'Book do Vale das Montanhas aberto e páginas internas' },
  // no Figma não há posts de redes sociais (só o título solto), então o bloco fica de fora
  redes: null,
  brandTop: 4,
  logos: [
    { src: img('logo-principal.svg'), w: 441, h: 266, box: 681, alt: 'Logo Vale das Montanhas Residencial' },
    { src: img('logo-versoes.svg'), w: 624, h: 662, alt: 'Versões do logo' },
  ],
  fonte: { family: 'Proxima Nova Wide', css: "'Proxima Nova Wide', 'Archivo'", weights: ['Light', 'Medium', 'Bold'] },
  // o Figma deste case não tem a paleta de cores
  cores: null,
  destaque: { img: img('destaque.jpg'), alt: 'Piscina do Vale das Montanhas ao pôr do sol, com as montanhas ao fundo', h: 1104 },
  lp: {
    monitor: img('lp-monitor.jpg'),
    phone: { src: img('lp-celular.webp'), x: 1003, y: 852, w: 665, h: 665 },
    h: 3911,
    tiles: [
      { src: img('lp-1.webp'), x: 263, y: 982, h: 1070, offset: 0, imgH: 1069 },
      { src: img('lp-2.webp'), x: 892, y: 1625, h: 1176, offset: 0, imgH: 1177 },
      { src: img('lp-3.webp'), x: 263, y: 2112, h: 1077, offset: 0, imgH: 1087 },
      { src: img('lp-4.webp'), x: 892, y: 2850, h: 1061, offset: 0, imgH: 1063 },
    ],
  },
  materiais: [
    { alt: 'Folder', layers: [{ src: img('folder.jpg'), alt: 'Folder do Vale das Montanhas aberto e fechado', x: 0, y: 0, w: 1459, h: 816, cover: true }] },
    { alt: 'Outdoor', layers: [{ src: img('outdoor.jpg'), alt: 'Outdoor do Vale das Montanhas', x: 0, y: 0, w: 1459, h: 816, cover: true }] },
  ],
  printTop: 144,
}
