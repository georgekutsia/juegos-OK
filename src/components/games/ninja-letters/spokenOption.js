const names = {
  esp: {
    A: ['ah', 'ha'], E: ['eh', 'he'], I: ['y'], O: ['oh'], U: ['uh'],
    Á: ['a', 'a con tilde'], É: ['e', 'e con tilde'], Í: ['i', 'i con tilde'],
    Ó: ['o', 'o con tilde'], Ú: ['u', 'u con tilde'],
    B: ['be'], C: ['ce', 'se', 'sé'], D: ['de'], F: ['efe'], G: ['ge'], H: ['hache'],
    J: ['jota'], K: ['ka'], L: ['ele'], M: ['eme', 'em'], N: ['ene', 'en'], Ñ: ['eñe'],
    P: ['pe'], Q: ['cu'], R: ['erre', 'ere'], S: ['ese'], T: ['te', 'té'],
    V: ['uve', 've'], W: ['uve doble', 'doble u'], X: ['equis'], Y: ['ye', 'i griega'], Z: ['zeta'],
  },
  ger: {
    B: ['be', 'beh'], C: ['ce', 'zeh'], D: ['de', 'deh'], F: ['ef', 'eff'],
    G: ['ge', 'geh'], H: ['ha'], J: ['jot'], K: ['ka'], L: ['el', 'ell'],
    M: ['em', 'emm'], N: ['en', 'enn'], P: ['pe', 'peh'], Q: ['ku', 'kuh'],
    R: ['er', 'err'], S: ['es', 'ess'], T: ['te', 'teh'], V: ['fau'],
    W: ['we', 'weh'], X: ['iks'], Y: ['ypsilon'], Z: ['zett'],
    Ä: ['a umlaut', 'ä umlaut'], Ö: ['o umlaut', 'ö umlaut'], Ü: ['u umlaut', 'ü umlaut'],
  },
};

export function spokenOption(transcript, options, colors, language) {
  const words = transcript.normalize('NFC').toLowerCase().match(/\p{L}+/gu) || [];
  const phrase = words.join(' ');
  const german = language === 'ger';
  const letterName = german
    ? phrase.replace(/^(?:es ist |das ist )/, '').replace(/^(?:(?:der )?buchstabe |das |die )/, '').split(' wie ')[0]
    : phrase.replace(/^(?:creo que |yo diría que )/, '').replace(/^(?:es |digo |elijo )/, '')
      .replace(/^(?:(?:la )?letra |la )/, '').split(' de ')[0];
  const dictionary = names[german ? 'ger' : 'esp'];
  const literal = options.findIndex(letter => letterName === letter.toLowerCase());
  if (literal >= 0) return literal;
  const byLetter = options.findIndex(letter =>
    dictionary[letter]?.includes(letterName) || (new Set(letterName).size === 1 && letterName[0] === letter.toLowerCase())
  );
  if (byLetter >= 0) return byLetter;
  const byColor = colors.map(group => group.some(name => words.includes(name)));
  return byColor.filter(Boolean).length === 1 ? byColor.indexOf(true) : -1;
}
