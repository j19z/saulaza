export type WorldCupVisual = {
  title: string;
  subtitle: string;
  imageUrl: string;
  alt: string;
  credit: string;
  license: string;
  sourceUrl: string;
  objectPosition?: string;
};

export const WORLD_CUP_LOGO_WORDMARK = {
  imageUrl:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2c/2026_FIFA_World_Cup_emblem_%28with_wordmark%29.svg/960px-2026_FIFA_World_Cup_emblem_%28with_wordmark%29.svg.png",
  alt: "FIFA World Cup 2026 wordmark",
  credit: "FIFA, via Wikimedia Commons",
  license: "PD textlogo / trademark",
  sourceUrl:
    "https://commons.wikimedia.org/wiki/File:2026_FIFA_World_Cup_emblem_(with_wordmark).svg",
};

export const WORLD_CUP_LOGO_MARK = {
  imageUrl:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e5/2026_FIFA_World_Cup_emblem_%28without_trophy%29.svg/500px-2026_FIFA_World_Cup_emblem_%28without_trophy%29.svg.png",
  alt: "FIFA World Cup 2026 emblem",
  credit: "FIFA, via Wikimedia Commons",
  license: "PD textlogo / trademark",
  sourceUrl:
    "https://commons.wikimedia.org/wiki/File:2026_FIFA_World_Cup_emblem_(without_trophy).svg",
};

export const WORLD_CUP_VISUALS: WorldCupVisual[] = [
  {
    title: "Pele, Mexico 1970",
    subtitle: "Brazil celebra la tercera estrella en el Azteca.",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/8/85/Pele_celebrating_1970.jpg/960px-Pele_celebrating_1970.jpg",
    alt: "Pele celebrating Brazil's 1970 World Cup title in Mexico City",
    credit: "Unknown / Associated Press, via El Grafico",
    license: "Public domain",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Pele_celebrating_1970.jpg",
    objectPosition: "center",
  },
  {
    title: "Maradona, Mexico 1986",
    subtitle: "Argentina levanta la copa en el Estadio Azteca.",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cf/Maradona_cup_azteca.jpg/960px-Maradona_cup_azteca.jpg",
    alt: "Diego Maradona holding the 1986 FIFA World Cup trophy",
    credit: "Carlo Fumagalli / El Grafico",
    license: "Public domain",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Maradona_cup_azteca.jpg",
    objectPosition: "center",
  },
  {
    title: "Zidane, Germany 2006",
    subtitle: "Una final historica para Francia.",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/9/92/Zinedine_zidane_wcf_2006.jpg/960px-Zinedine_zidane_wcf_2006.jpg",
    alt: "Zinedine Zidane during the 2006 World Cup final",
    credit: "David Ruddell",
    license: "CC BY 2.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Zinedine_zidane_wcf_2006.jpg",
    objectPosition: "center 24%",
  },
  {
    title: "Cristiano, Russia 2018",
    subtitle: "Portugal en una noche de eliminacion directa.",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/9/9a/Cristiano_Ronaldo_Portugal.jpg",
    alt: "Cristiano Ronaldo playing for Portugal at the 2018 World Cup",
    credit: "Anna Nassi / soccer.ru",
    license: "CC BY-SA 3.0 / GFDL",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Cristiano_Ronaldo_Portugal.jpg",
    objectPosition: "center top",
  },
  {
    title: "Mbappe, Russia 2018",
    subtitle: "El mejor joven del torneo con Francia campeona.",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e5/Kylian_Mbapp%C3%A9_2018.jpg/500px-Kylian_Mbapp%C3%A9_2018.jpg",
    alt: "Kylian Mbappe receiving his 2018 World Cup young player award",
    credit: "Anton Zaytsev / soccer.ru",
    license: "CC BY-SA 3.0 / GFDL",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Kylian_Mbapp%C3%A9_2018.jpg",
    objectPosition: "center top",
  },
  {
    title: "Messi, Qatar 2022",
    subtitle: "Argentina vuelve a tocar la gloria.",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/b/b4/Lionel-Messi-Argentina-2022-FIFA-World-Cup_%28cropped%29.jpg",
    alt: "Lionel Messi playing for Argentina at the 2022 World Cup",
    credit: "Hossein Zohrevand / Tasnim News Agency",
    license: "CC BY 4.0",
    sourceUrl:
      "https://commons.wikimedia.org/wiki/File:Lionel-Messi-Argentina-2022-FIFA-World-Cup_(cropped).jpg",
    objectPosition: "center top",
  },
];

export const WORLD_CUP_TROPHY_VISUAL: WorldCupVisual = {
  title: "Trofeo FIFA World Cup",
  subtitle: "La copa que persiguen 48 selecciones.",
  imageUrl:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/FIFA_World_Cup_Trophy_%28Ank_Kumar%2C_Infosys_Limited%29_03.jpg/500px-FIFA_World_Cup_Trophy_%28Ank_Kumar%2C_Infosys_Limited%29_03.jpg",
  alt: "FIFA World Cup trophy on display at the FIFA Museum in Zurich",
  credit: "Ank Kumar",
  license: "CC BY-SA 4.0",
  sourceUrl:
    "https://commons.wikimedia.org/wiki/File:FIFA_World_Cup_Trophy_(Ank_Kumar,_Infosys_Limited)_03.jpg",
  objectPosition: "center",
};
