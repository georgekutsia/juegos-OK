import dinoDataBase from './dinoDataBase.js';

const gruppen = {
  teropodoGrande: 'Großer Theropode', ceratopsio: 'Ceratopsier', teropodoPequeno: 'Kleiner Theropode',
  acorazado: 'Gepanzerter Dinosaurier', sauropodo: 'Sauropode', ornitopodo: 'Ornithopode',
  paquicefalosaurio: 'Pachycephalosaurier', sauropodomorfo: 'Sauropodomorph',
};
const ernaehrung = { carnivoro: 'Fleischfresser', herbivoro: 'Pflanzenfresser', omnivoro: 'Allesfresser' };
const zeitalter = {
  triasicoTardio: 'Späte Trias', jurasicoTemprano: 'Früher Jura', jurasicoMedio: 'Mittlerer Jura',
  jurasicoTardio: 'Später Jura', cretacicoTemprano: 'Frühe Kreidezeit', cretacicoTardio: 'Späte Kreidezeit',
};
const laender = {
  DZ: 'Algerien', AR: 'Argentinien', BE: 'Belgien', CA: 'Kanada', CN: 'China', EG: 'Ägypten',
  GB: 'Vereinigtes Königreich', FR: 'Frankreich', DE: 'Deutschland', MN: 'Mongolei', MA: 'Marokko',
  NA: 'Nordafrika', PT: 'Portugal', ZA: 'Südafrika', CH: 'Schweiz', TZ: 'Tansania',
  US: 'USA', ZW: 'Simbabwe',
};
const fortbewegung = {
  bipedo: 'Lief auf zwei Beinen', cuadrupedo: 'Lief auf vier Beinen',
  variable: 'Konnte auf zwei oder vier Beinen laufen', bipedoPlaneador: 'Lief auf zwei Beinen und konnte gleiten oder fliegen',
};
const bewegungsarten = { caminar: 'Laufen', nadar: 'Schwimmen', volar: 'Fliegen' };
const faehigkeiten = {
  tyrannosaurus: 'Seine Kiefer konnten Knochen zerbeißen.',
  triceratops: 'Er schnitt Pflanzen mit dem Schnabel ab und zerkleinerte sie mit den Zähnen.',
  velociraptor: 'Er besaß an jedem Hinterfuß eine gebogene Kralle.',
  stegosaurus: 'Er trug Platten auf dem Rücken und Stacheln am Schwanz.',
  brachiosaurus: 'Mit seinem langen Hals erreichte er hoch wachsende Pflanzen.',
  diplodocus: 'Er hatte einen außergewöhnlich langen Hals und Schwanz.',
  spinosaurus: 'Er hatte eine lange Schnauze und ein großes Rückensegel.',
  ankylosaurus: 'Sein Körper war durch Knochenplatten geschützt.',
  allosaurus: 'Er jagte mit scharfen Zähnen und Krallen.',
  apatosaurus: 'Er war ein Sauropode mit langem Hals und Schwanz.',
  parasaurolophus: 'Er hatte einen langen, hohlen Kopfkamm.',
  iguanodon: 'Er konnte auf zwei oder vier Beinen laufen.',
  argentinosaurus: 'Er gehörte zu den größten bekannten Sauropoden.',
  giganotosaurus: 'Er war ein großer Räuber mit gezackten Zähnen.',
  carnotaurus: 'Er hatte zwei kurze Hörner über den Augen.',
  dilophosaurus: 'Er trug zwei knöcherne Kämme auf dem Schädel.',
  deinonychus: 'Er hatte an jedem Hinterfuß eine große gebogene Kralle.',
  pachycephalosaurus: 'Sein Schädel besaß eine sehr dicke Knochenkuppel.',
  gallimimus: 'Er hatte lange Hinterbeine und einen zahnlosen Schnabel.',
  compsognathus: 'Er war ein kleiner Räuber, der auf zwei Beinen lief.',
  coelophysis: 'Er hatte einen leichten Körperbau und lange Beine.',
  oviraptor: 'Er hatte einen zahnlosen Schnabel.',
  maiasaura: 'Er baute Nester für seine Eier und Jungen.',
  edmontosaurus: 'Er hatte einen breiten Schnabel und viele Zahnreihen.',
  corythosaurus: 'Er trug einen großen knöchernen Kopfkamm.',
  hadrosaurus: 'Er war ein Ornithopode mit breitem Schnabel.',
  plateosaurus: 'Er hatte einen langen Hals und Krallen an den Händen.',
  protoceratops: 'Er hatte einen kräftigen Schnabel und einen Nackenschild.',
  styracosaurus: 'Er trug ein Nasenhorn und Stacheln am Nackenschild.',
  centrosaurus: 'Er hatte ein großes Horn auf der Nase.',
  torosaurus: 'Er hatte einen großen Nackenschild und zwei lange Hörner.',
  ceratosaurus: 'Er hatte ein Horn auf der Nase.',
  megalosaurus: 'Er war ein großer zweibeiniger Theropode.',
  carcharodontosaurus: 'Er hatte große Zähne mit gezackten Kanten.',
  acrocanthosaurus: 'Er hatte hohe Wirbelfortsätze auf dem Rücken.',
  albertosaurus: 'Er war ein Tyrannosaurier mit großen Kiefern.',
  tarbosaurus: 'Er war ein großer asiatischer Tyrannosaurier.',
  utahraptor: 'Er hatte an jedem Hinterfuß eine große gebogene Kralle.',
  microraptor: 'Er hatte lange Federn an allen vier Gliedmaßen.',
  therizinosaurus: 'Er hatte sehr lange Krallen an den Vorderfüßen.',
  nodosaurus: 'Er trug schützende Knochenplatten auf dem Körper.',
  euoplocephalus: 'Er hatte einen Körperpanzer und eine Schwanzkeule.',
  sauropelta: 'Er trug Knochenplatten und Stacheln nahe den Schultern.',
  kentrosaurus: 'Er trug Platten und lange Stacheln am Schwanz.',
  mamenchisaurus: 'Er hatte einen besonders langen Hals.',
  camarasaurus: 'Er hatte einen kräftigen Schädel und einen langen Hals.',
  patagotitan: 'Er gehörte zu den größten bekannten Sauropoden.',
  dreadnoughtus: 'Er war ein Sauropode mit riesigem Körper und langem Hals.',
  saltasaurus: 'Er trug kleine Knochenplatten in der Haut.',
  amargasaurus: 'Er hatte verlängerte Wirbelfortsätze am Hals.',
};
const waffen = {
  tyrannosaurus: 'Kiefer und Zähne, die Knochen zerbeißen konnten.', triceratops: 'Drei Gesichtshörner.',
  velociraptor: 'Gebogene Krallen und Zähne.', stegosaurus: 'Stacheln am Schwanz.',
  spinosaurus: 'Kiefer mit kegelförmigen Zähnen.', ankylosaurus: 'Knöcherne Schwanzkeule.',
  allosaurus: 'Scharfe Zähne und Krallen.', iguanodon: 'Daumenstachel.',
  giganotosaurus: 'Gezackte Zähne.', carnotaurus: 'Zähne und Kiefer.',
  dilophosaurus: 'Zähne und Krallen.', deinonychus: 'Gebogene Krallen und Zähne.',
  ceratosaurus: 'Zähne und Krallen.', carcharodontosaurus: 'Gezackte Zähne.',
  albertosaurus: 'Kiefer und Zähne.', tarbosaurus: 'Kiefer und Zähne.',
  utahraptor: 'Gebogene Krallen und Zähne.', therizinosaurus: 'Lange Vorderkrallen.',
  nodosaurus: 'Panzer aus Knochenplatten.', euoplocephalus: 'Panzerung und Schwanzkeule.',
  sauropelta: 'Panzerung und Schulterstacheln.', kentrosaurus: 'Stacheln am Schwanz.',
  saltasaurus: 'Knochenplatten in der Haut.',
};

const dinoDataGer = dinoDataBase.map(dino => ({
  ...dino,
  grupo: gruppen[dino.grupo],
  alimentacion: ernaehrung[dino.alimentacion],
  periodo: zeitalter[dino.periodo],
  ubicacion: dino.paises.map(pais => laender[pais]).join(', '),
  desplazamiento: dino.desplazamiento ? fortbewegung[dino.desplazamiento] : null,
  medios: dino.medios.map(medio => bewegungsarten[medio]),
  habilidad: faehigkeiten[dino.id],
  armas: waffen[dino.id] || null,
  imagenReal: `/img/dinosaurs/${dino.id}-real.jpg`,
  imagenAnimada: `/img/dinosaurs/${dino.id}-animated.jpg`,
  sonido: [],
}));

export default dinoDataGer;
