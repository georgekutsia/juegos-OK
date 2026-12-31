import dinoDataBase from './dinoDataBase.js';

const grupos = {
  teropodoGrande: 'Terópodo grande', ceratopsio: 'Ceratopsio', teropodoPequeno: 'Terópodo pequeño',
  acorazado: 'Dinosaurio acorazado', sauropodo: 'Saurópodo', ornitopodo: 'Ornitópodo',
  paquicefalosaurio: 'Paquicefalosaurio', sauropodomorfo: 'Sauropodomorfo',
};
const dietas = { carnivoro: 'Carnívoro', herbivoro: 'Herbívoro', omnivoro: 'Omnívoro' };
const periodos = {
  triasicoTardio: 'Triásico tardío', jurasicoTemprano: 'Jurásico temprano', jurasicoMedio: 'Jurásico medio',
  jurasicoTardio: 'Jurásico tardío', cretacicoTemprano: 'Cretácico temprano', cretacicoTardio: 'Cretácico tardío',
};
const paises = {
  DZ: 'Argelia', AR: 'Argentina', BE: 'Bélgica', CA: 'Canadá', CN: 'China', EG: 'Egipto',
  GB: 'Reino Unido', FR: 'Francia', DE: 'Alemania', MN: 'Mongolia', MA: 'Marruecos',
  NA: 'Norte de África', PT: 'Portugal', ZA: 'Sudáfrica', CH: 'Suiza', TZ: 'Tanzania',
  US: 'Estados Unidos', ZW: 'Zimbabue',
};
const desplazamientos = {
  bipedo: 'Caminaba sobre dos patas', cuadrupedo: 'Caminaba sobre cuatro patas',
  variable: 'Podía desplazarse sobre dos o cuatro patas', bipedoPlaneador: 'Caminaba sobre dos patas y podía planear o volar',
};
const medios = { caminar: 'Caminar', nadar: 'Nadar', volar: 'Volar' };
const habilidades = {
  tyrannosaurus: 'Tenía mandíbulas capaces de triturar huesos.',
  triceratops: 'Cortaba plantas con el pico y las trituraba con sus dientes.',
  velociraptor: 'Usaba una garra curva en cada pata trasera.',
  stegosaurus: 'Llevaba placas sobre el lomo y púas en la cola.',
  brachiosaurus: 'Su largo cuello le permitía alcanzar vegetación alta.',
  diplodocus: 'Tenía un cuello y una cola extraordinariamente largos.',
  spinosaurus: 'Tenía un hocico alargado y una gran vela dorsal.',
  ankylosaurus: 'Su cuerpo estaba protegido por placas óseas.',
  allosaurus: 'Cazaba con dientes afilados y garras.',
  apatosaurus: 'Era un saurópodo de cuello y cola largos.',
  parasaurolophus: 'Tenía una cresta hueca y alargada en la cabeza.',
  iguanodon: 'Podía desplazarse sobre dos o cuatro patas.',
  argentinosaurus: 'Fue uno de los saurópodos más grandes conocidos.',
  giganotosaurus: 'Era un gran depredador de dientes aserrados.',
  carnotaurus: 'Tenía dos cuernos cortos encima de los ojos.',
  dilophosaurus: 'Tenía dos crestas óseas sobre el cráneo.',
  deinonychus: 'Tenía una gran garra curva en cada pata trasera.',
  pachycephalosaurus: 'Su cráneo tenía una cúpula ósea muy gruesa.',
  gallimimus: 'Tenía patas traseras largas y un pico sin dientes.',
  compsognathus: 'Era un pequeño depredador que caminaba sobre dos patas.',
  coelophysis: 'Tenía el cuerpo ligero y las patas largas.',
  oviraptor: 'Tenía un pico sin dientes.',
  maiasaura: 'Construía nidos para sus huevos y crías.',
  edmontosaurus: 'Tenía un pico ancho y numerosas filas de dientes.',
  corythosaurus: 'Llevaba una gran cresta ósea en la cabeza.',
  hadrosaurus: 'Era un ornitópodo de pico ancho.',
  plateosaurus: 'Tenía cuello largo y manos con garras.',
  protoceratops: 'Tenía un pico fuerte y una gola ósea.',
  styracosaurus: 'Llevaba un cuerno nasal y púas en la gola.',
  centrosaurus: 'Tenía un gran cuerno sobre la nariz.',
  torosaurus: 'Tenía una gola ósea grande y dos cuernos largos.',
  ceratosaurus: 'Tenía un cuerno sobre la nariz.',
  megalosaurus: 'Era un terópodo grande que caminaba sobre dos patas.',
  carcharodontosaurus: 'Tenía dientes grandes de bordes aserrados.',
  acrocanthosaurus: 'Tenía espinas vertebrales altas sobre el lomo.',
  albertosaurus: 'Era un tiranosáurido de grandes mandíbulas.',
  tarbosaurus: 'Era un gran tiranosáurido asiático.',
  utahraptor: 'Tenía una gran garra curva en cada pata trasera.',
  microraptor: 'Tenía plumas largas en las cuatro extremidades.',
  therizinosaurus: 'Tenía garras delanteras muy largas.',
  nodosaurus: 'Llevaba placas óseas protectoras sobre el cuerpo.',
  euoplocephalus: 'Tenía armadura corporal y una maza en la cola.',
  sauropelta: 'Tenía placas óseas y púas cerca de los hombros.',
  kentrosaurus: 'Llevaba placas y largas púas en la cola.',
  mamenchisaurus: 'Tenía un cuello especialmente largo.',
  camarasaurus: 'Tenía un cráneo robusto y un cuello largo.',
  patagotitan: 'Fue uno de los mayores saurópodos conocidos.',
  dreadnoughtus: 'Era un saurópodo de cuerpo enorme y cuello largo.',
  saltasaurus: 'Tenía pequeñas placas óseas en la piel.',
  amargasaurus: 'Tenía espinas vertebrales alargadas en el cuello.',
};
const armas = {
  tyrannosaurus: 'Mandíbulas y dientes capaces de romper huesos.', triceratops: 'Tres cuernos faciales.',
  velociraptor: 'Garras curvas y dientes.', stegosaurus: 'Púas en la cola.',
  spinosaurus: 'Mandíbulas con dientes cónicos.', ankylosaurus: 'Maza ósea en la cola.',
  allosaurus: 'Dientes afilados y garras.', iguanodon: 'Púa en el pulgar.',
  giganotosaurus: 'Dientes aserrados.', carnotaurus: 'Dientes y mandíbulas.',
  dilophosaurus: 'Dientes y garras.', deinonychus: 'Garras curvas y dientes.',
  ceratosaurus: 'Dientes y garras.', carcharodontosaurus: 'Dientes aserrados.',
  albertosaurus: 'Mandíbulas y dientes.', tarbosaurus: 'Mandíbulas y dientes.',
  utahraptor: 'Garras curvas y dientes.', therizinosaurus: 'Garras delanteras largas.',
  nodosaurus: 'Armadura de placas óseas.', euoplocephalus: 'Armadura y maza caudal.',
  sauropelta: 'Armadura y púas en los hombros.', kentrosaurus: 'Púas en la cola.',
  saltasaurus: 'Placas óseas en la piel.',
};

const dinoDataEsp = dinoDataBase.map(dino => ({
  ...dino,
  grupo: grupos[dino.grupo],
  alimentacion: dietas[dino.alimentacion],
  periodo: periodos[dino.periodo],
  ubicacion: dino.paises.map(pais => paises[pais]).join(', '),
  desplazamiento: dino.desplazamiento ? desplazamientos[dino.desplazamiento] : null,
  medios: dino.medios.map(medio => medios[medio]),
  habilidad: habilidades[dino.id],
  armas: armas[dino.id] || null,
  imagenReal: `/img/dinosaurs/${dino.id}-real.jpg`,
  imagenAnimada: `/img/dinosaurs/${dino.id}-animated.jpg`,
  sonido: [],
}));

export default dinoDataEsp;
