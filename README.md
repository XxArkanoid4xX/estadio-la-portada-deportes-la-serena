# Estadio La Portada 3D

Visor de localidades de la casa de Club Deportes La Serena. Elige tribuna, sector, fila y asiento en el plano y abre su perspectiva en el modelo. Puedes alternar entre las dos últimas ubicaciones, cambiar a una butaca contigua, girar desde el mismo punto, ampliar o volver al plano conservando el asiento. El visor usa códigos propios como `P-B03-F05-A07`.

## Investigación y alcance

| Dato | Evidencia |
| --- | --- |
| Apertura original | 26 de agosto de 1952, durante el Plan Serena. |
| Recinto representado | Reconstrucción iniciada en 2013 y reinaugurada el 13 de mayo de 2015. |
| Cancha | 105 × 68 m de césped natural según la memoria del IND y la ficha de obra. |
| Pista | Ocho carriles de superficie sintética, representada en rojo conforme a las imágenes del recinto terminado. |
| Capacidad | 18.000 en el programa del IND, 18.501 en la ficha de obra de CChC y 18.243 en StadiumDB. El aforo autorizado varía por partido, como los 10.500 anunciados para La Serena contra Colo Colo en 2026. |
| Administración | Municipalidad de La Serena, según la memoria del club ante la CMF. La memoria describe propiedad estatal. La licitación de diseño describe el terreno como municipal. Se conserva la distinción documental sin resolver la titularidad registral. |

La planta moderna usa dos anillos de graderías y un nivel superior dividido en piezas, una cancha hundida respecto de la calle, una cubierta de tela con estructura metálica y mayor proyección en Pacífico, marcos exteriores de hormigón y luminarias en la cubierta. Las fotos confirmaron butacas rojas, la fachada central de Pacífico, la pista rojiza, los pasillos anchos, las barandas y las bancas a nivel de pista. El norte del visor sigue la cabecera norte del eje del campo. Las calles representan el entorno de Amunátegui, Avenida Estadio y Balmaceda de manera contextual.

Pacífico, Andes, Galería Norte y Galería Sur son referencias espaciales documentadas. El anuncio de 2019 vincula Andes con Martín Badía y Galería Sur con Mauricio Salazar. Los anuncios de venta también usan Tribuna Central, Lateral, Marquesina y Palco. La distribución comercial y de accesos depende del encuentro.

La numeración y la cantidad de filas y asientos del modelo son referenciales. Carecemos de un padrón público de localidades por fila. Las dimensiones secundarias, pendientes, emplazamiento exacto del tablero, barandas, marcas de pista y edificios del entorno son aproximaciones de reconstrucción. El modelo abarca el cuenco, fachadas, explanadas y volúmenes visibles. Camarines, sala de prensa y otros espacios cerrados quedan fuera por falta de levantamiento suficiente. El sitio ofrece visualización, sin venta, precios ni reservas.

### Referencias

- [Archivo Planimétrico del MOP · ficha de 1952](https://aph.mop.gob.cl/planimetria/estadio-la-portada-de-la-serena-14/) y [Diario El Día · apertura y reinauguración](https://www.diarioeldia.cl/noticias/2020/05/15/71376-a-cinco-anos-de-la-reinauguracion-del-estadio-la-portada-de-la-serena).
- [IND y ArchDaily · memoria del proyecto y plantas de ambos niveles](https://www.archdaily.com/es/02-229192/estadio-la-portada-en-la-serena), [CChC · detalle de construcción](https://old.cchc.cl/uploads/archivos/archivos/En-Concreto-mayo-2015.pdf#page=40) y [StadiumDB · vistas aéreas, exteriores e interiores](https://stadiumdb.com/stadiums/chi/estadio_la_portada).
- [CORE Coquimbo · fotografías de la reapertura](https://www.corecoquimbo.cl/galerias-de-imagenes/region/estadio-la-portada-vuelve-a-abrir-sus-puertas-con-masivo-espectaluco) y [AS / ANFP · instalaciones interiores](https://chile.as.com/chile/2015/05/14/album/1431612669_719624.html).
- [CMF · memoria del Club Deportes La Serena](https://www.cmfchile.cl/institucional/inc/inf_financiera/ifrs/safec_ifrs_verarchivo.php?auth=NmVmMWEyOWZkMzQzM2QzMGIzMWIzMTc3NDQ0ODY1N2Q%3D&send=iEzbA%2FyHiROSxkrqtsxvpDVPAdZlwv91jVuVOJ9IMscekzlNomHa9Gb66lqouezQdTdtQDofn7HkI1RMb+GoNVGOPu9Y%2Fpkt2ZSH1BF1vITFHmGrIz3rGKznDPPYZoAdT3Z2fMxoMfWX80vpCIvoWhkE7KI4PeiuMA%3D%3D#page=4) y [Mercado Público · antecedentes de licitación](https://www.mercadopublico.cl/Procurement/Modules/RFB/AuthorizationProcess/AcquisitionDetail.aspx?qs=J1N8wjFstxOdpKdzEQnk3g%3D%3D).
- [Nombre de Andes y Galería Sur informado por el club](https://www.diarioeldia.cl/noticias/2019/04/11/61609-historicos-regresan-a-la-portada-tickets-de-galeria-y-tribuna-llevaran-el-nombre-de-idolos-granates), [Pacífico y distribución histórica de ingresos](https://www.biobiochile.cl/noticias/2015/12/02/final-copa-chile-2015-seguridad-maxima-para-el-superclasico-en-la-portada-de-la-serena.shtml) y [sectores y aforo publicados para un partido de 2026](https://www.diarioeldia.cl/noticias/2026/05/26/139008-la-portada-tendra-aforo-de-10500-personas-y-presencia-de-ambas-hinchadas).
- Fotografía de [Cakitarika en Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Portada_2015_2.jpg), convertida a WebP y distribuida con [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Escudo del club publicado en la [ficha ANFP](https://www.anfp.cl/clubes/deportes-la-serena/).

## Arquitectura

React, TypeScript, Vite, Three.js y OrbitControls. `src/model` contiene la geometría procedural, `src/data/locations.ts` deriva las butacas y sus códigos de los peldaños, `src/view` controla la escena y `src/ui` contiene el plano y la navegación. Tanto el plano como las instancias de butacas usan las mismas coordenadas. La cámara queda a 1,14 m sobre la grada y 12 cm hacia delante desde el centro de la butaca. El giro modifica la orientación y el zoom modifica el campo visual sin mover el punto de observación. La selección y la comparación recorren una única escena WebGL.

La escena se carga por separado y renderiza bajo demanda. Las gradas, barandas y techumbre agrupan geometrías por material. Las butacas usan instancias. La densidad de píxeles y las sombras se reducen en dispositivos con entrada táctil o visores estrechos. La vista desde un asiento requiere WebGL 2.

## Desarrollo

Requiere Node.js 24. El despliegue usa Vercel con `npm ci`, `npm run build` y salida `dist`. El proyecto no necesita variables de entorno.

```sh
npm ci
npm run dev
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run preview -- --port 4293
npm run test:browser
```

La prueba de navegador admite `PORTADA_URL` para apuntar al sitio público y `PORTADA_EVIDENCE` para guardar capturas.

## Luz del partido y alrededores

El simulador calcula la posición solar con SunCalc y la hora civil de Chile. Su eje de cancha utiliza una orientación cartográfica aproximada de 8,4° respecto al norte geográfico. La exposición individual cruza la geometría de la escena a la altura de ojos. Dos proyectores de referencia aportan sombras y el resto completa la cobertura visual. La intensidad es ilustrativa. [Cancha en OpenStreetMap](https://www.openstreetmap.org/way/545118556).

El borde de avenida Estadio distingue la calzada, el ensanche de vereda y la transición de altura hacia la explanada. El terreno conserva su relación rehundida con el acceso. [Planimetría de La Portada](https://aph.mop.gob.cl/planimetria/estadio-la-portada-de-la-serena-14/).
