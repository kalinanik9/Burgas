import './style.css';
import {Map, View} from 'ol';
import TileLayer from 'ol/layer/Tile';
import OSM from 'ol/source/OSM';
import XYZ from 'ol/source/XYZ.js';
import LayerGroup from 'ol/layer/Group.js';
import TileWMS from 'ol/source/TileWMS.js';
import MousePosition from 'ol/control/MousePosition.js';
import {createStringXY} from 'ol/coordinate.js';
import proj4 from 'proj4';
import {register} from 'ol/proj/proj4';
//import ScaleLine from 'ol/control/ScaleLine.js';



proj4.defs("EPSG:7800","+proj=utm +zone=35 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs +type=crs");
register(proj4);

proj4.defs("EPSG:7801", "+proj=lcc +lat_0=42.6678756833333 +lon_0=25.5 +lat_1=42 +lat_2=43.3333333333333 +x_0=500000 +y_0=4725824.3591 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs +type=crs")
register(proj4);


const view = new View ({
  center : [3059621.368199, 5232756.659024],
   zoom: 9
})

const map = new Map({
  target: 'map',
  view: view
});

// Добавяне на базови слоеве и карти
//Добавяне на Open Street Map

const osmMap = new TileLayer({
  source: new OSM (),
  visible: true,
  title:'OSM'
})

// Добавяне на Google Satellite 

const GoogleSat = new TileLayer({
  source: new XYZ({
    url: 'https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}'
  }),
  visible: false,
  title: 'GoogleSat'
})

// Групиране на базовите слоеве в група

const baseLayerGroup = new LayerGroup({
  layers:[osmMap, GoogleSat]
})

map.addLayer(baseLayerGroup);

//добавяне на слоеве от geoserver за областта

// Добавяне на слоеве от GeoServer за областта

const BurgasDistrict = new TileLayer({
  source: new TileWMS({
    url: 'http://localhost:8080/geoserver/Burgas/wms',
    params: {
      'VERSION': '1.1.0',
      'TILED': true,
      'LAYERS': 'Burgas:Burgas'
    },
    serverType: 'geoserver',
  }),
  visible: true,
  title: 'BurgasDistrict'
});


// Добавяне на слоеве от GeoServer за областта

const BurgasMun = new TileLayer({
  source: new TileWMS({
    url: 'http://localhost:8080/geoserver/Burgas/wms',
    params: {
      'VERSION': '1.1.0',
      'TILED': true,
      'LAYERS': 'Burgas:Burgas_Mun'
    },
    serverType: 'geoserver',
  }),
  visible: true,
  title: 'BurgasMun'
});


const BurgasRivers = new TileLayer({
  source: new TileWMS({
    url: 'http://localhost:8080/geoserver/Burgas/wms',
    params: {
      'VERSION': '1.1.0',
      'TILED': true,
      'LAYERS': 'Burgas:Burgas_Rivers'
    },
    serverType: 'geoserver',
  }),
  visible: true,
  title: 'BurgasRivers'
});

const BurgasSoils = new TileLayer({
  source: new TileWMS({
    url: 'http://localhost:8080/geoserver/Burgas/wms',
    params: {
      'VERSION': '1.1.0',
      'TILED': true,
      'LAYERS': 'Burgas:Burgas_Soils'
    },
    serverType: 'geoserver',
  }),
  visible: true,
  title: 'BurgasSoils'
});


const BurgasDistrictCenter = new TileLayer({
  source: new TileWMS({
    url: 'http://localhost:8080/geoserver/Burgas/wms',
    params: {
      'VERSION': '1.1.0',
      'TILED': true,
      'LAYERS': 'Burgas:District_Center'
    },
    serverType: 'geoserver',
  }),
  visible: true,
  title: 'BurgasDistrictCenter'
});


const BurgasMuntCenter = new TileLayer({
  source: new TileWMS({
    url: 'http://localhost:8080/geoserver/Burgas/wms',
    params: {
      'VERSION': '1.1.0',
      'TILED': true,
      'LAYERS': 'Burgas:Mun_Center'
    },
    serverType: 'geoserver',
  }),
  visible: true,
  title: 'BurgasMuntCenter'
});


const thematicLayerGroup = new LayerGroup({
  layers: [
    BurgasSoils,
    BurgasDistrict,
    BurgasMun,
    BurgasRivers,
    BurgasDistrictCenter,
    BurgasMuntCenter
  ]
});

map.addLayer(thematicLayerGroup);







const mousePositionControl = new MousePosition({
  coordinateFormat: createStringXY(0),
  projection: 'EPSG:7801'
})

map.addControl(mousePositionControl);

//const scalControl = new ScaleLine({
//  text: true,
//  bar: true,
//  steps: 6,
//  minWidth: 140
//});

//map.addControl(scalControl);



//Избор на проекция за координатите на курсура на мишката

const projectionSelect = document.getElementById('Myprojection');
projectionSelect.addEventListener('change', function(event){
  mousePositionControl.setProjection(event.target.value);
});

// layer switcher logic for basemap

const baseLayerElements = document.querySelectorAll('.sidebar > input[type=radio]');
console.log(baseLayerElements);
for(let baseLayerElement of baseLayerElements){
  //console.log(baseLayerElement);
  baseLayerElement.addEventListener('change', function(){
      //console.log(this.value);
      let baseLayerElementValue = this.value;
      baseLayerGroup.getLayers().forEach(function(element, index, array){
        let baseLayerTitle = element.get('title');
        element.setVisible(baseLayerTitle===baseLayerElementValue); 
      })
  })
}


//Включване и изключване на слоеве

const LayerElements = document.querySelectorAll('.toc input[type="checkbox"]');

LayerElements.forEach(checkbox => {
    checkbox.addEventListener('change', function() {
        const layerTitle = this.value;
        const layer = thematicLayerGroup.getLayers().getArray()
            .find(item => item.get('title') === layerTitle);

        if (layer) {
            layer.setVisible(this.checked);
        }
    });
});

// Показване/скриване на слайдера при натискане върху името на слоя

const layerToggleButtons = document.querySelectorAll('.layer-toggle');

layerToggleButtons.forEach(button => {
    button.addEventListener('click', function() {
        const layerItem = this.closest('.layer-item');
        const opacityRow = layerItem.querySelector('.opacity-row');
        const isExpanded = this.getAttribute('aria-expanded') === 'true';

        opacityRow.hidden = isExpanded;
        this.setAttribute('aria-expanded', String(!isExpanded));
    });
});


// Управление на прозрачността на слоевете

const opacitySliders = document.querySelectorAll('.opacity-slider');

opacitySliders.forEach(slider => {
    slider.addEventListener('input', function() {
        const layerTitle = this.dataset.layer;
        const opacityValue = parseFloat(this.value);

        // Намираме слоя по неговото title
        const layer = thematicLayerGroup.getLayers().getArray()
            .find(item => item.get('title') === layerTitle);

        if (layer) {
            layer.setOpacity(opacityValue);
        }
    });
});

//Изтегляне на векторни данни в geoJSON format


const urlWFS = "http://localhost:8080/geoserver/Burgas/ows"

document.getElementById('downdistrict').addEventListener('click', function () {

  const url = urlWFS +
              "?service=WFS&version=1.0.0&request=GetFeature&"+
              "typeName=Burgas%3ABurgas&outputFormat=application%2Fjson";

  fetch(url)
    .then(response => response.blob())
    .then(blob => {
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = "BurgasDistrict.geojson";
      link.click();
    });
});


document.getElementById('downsoils').addEventListener('click', function () {

  const url = urlWFS +
              "?service=WFS&version=1.0.0&request=GetFeature&"+
              "typeName=Burgas%3ABurgas_Soils&outputFormat=application%2Fjsonn";

  fetch(url)
    .then(response => response.blob())
    .then(blob => {
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = "BurgasSoils.geojson";
      link.click();
    });
});


document.getElementById('downmun').addEventListener('click', function () {

  const url = urlWFS +
              "?service=WFS&version=1.0.0&request=GetFeature&"+
              "typeName=Burgas%3ABurgas_Mun&outputFormat=application%2Fjson";

  fetch(url)
    .then(response => response.blob())
    .then(blob => {
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = "BurgasMun.geojson";
      link.click();
    });
});


document.getElementById('downrivers').addEventListener('click', function () {

  const url = urlWFS +
              "?service=WFS&version=1.0.0&request=GetFeature&"+
              "typeName=Burgas%3ABurgas_Rivers&outputFormat=application%2Fjson";

  fetch(url)
    .then(response => response.blob())
    .then(blob => {
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = "BurgasRivers.geojson";
      link.click();
    });
});


document.getElementById('downdistrictcenter').addEventListener('click', function () {

  const url = urlWFS +
              "?service=WFS&version=1.0.0&request=GetFeature&"+
              "typeName=Burgas%3ADistrict_Center&outputFormat=application%2Fjson";

  fetch(url)
    .then(response => response.blob())
    .then(blob => {
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = "BurgasDistrictCenter.geojson";
      link.click();
    });
});


document.getElementById('downmuncenter').addEventListener('click', function () {

  const url = urlWFS +
              "?service=WFS&version=1.0.0&request=GetFeature&"+
              "typeName=Burgas%3AMun_Center&outputFormat=application%2Fjson";

  fetch(url)
    .then(response => response.blob())
    .then(blob => {
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = "BurgasMunCenter.geojson";
      link.click();
    });
});


//Информация за обекти

map.on('singleclick', function (evt) {
  const viewResolution = map.getView().getResolution();

  const layersToQuery = [
    { name: "Инфо за почви", layer: BurgasSoils },
    { name: "Инфо за общини", layer: BurgasMun }
  ];

  const clickableLayers = [];

  const promises = layersToQuery.map(item => {
    const url = item.layer.getSource().getFeatureInfoUrl(
      evt.coordinate,
      viewResolution,
      'EPSG:3857',
      { 'INFO_FORMAT': 'application/json' }
    );

    return fetch(url)
      .then(r => r.json())
      .then(data => {
        if (data.features.length > 0) {
          clickableLayers.push({
            name: item.name,
            data: data
          });
        }
      });
  });

  Promise.all(promises).then(() => {
    const choiceDiv = document.getElementById('LayerChoice');
    const infoDiv = document.getElementById('Info');

    // Скрива старото инфо
    infoDiv.style.display = 'none';
    infoDiv.innerHTML = "";

    // Нулира менюто
    choiceDiv.innerHTML = "";

    // Няма обекти
    if (clickableLayers.length === 0) {
      choiceDiv.style.display = 'none';
      return;
    }

    // Само един слой има обект → директно показва инфото
    if (clickableLayers.length === 1) {
      choiceDiv.style.display = 'none';
      showFeatureInfo(clickableLayers[0].data, evt.pixel);
      return;
    }

    // Два или повече слоя
    choiceDiv.style.display = 'flex';
    choiceDiv.style.flexDirection = 'row';
    choiceDiv.style.gap = '10px';

    clickableLayers.forEach(item => {
      const btn = document.createElement('button');
      btn.textContent = item.name;
      btn.style.display = "block";
      btn.style.marginBottom = "5px";

      btn.onclick = () => {
        showFeatureInfo(item.data, evt.pixel);
      };

      choiceDiv.appendChild(btn);
    });

   });
});


function showFeatureInfo(data) {
  const infoDiv = document.getElementById('Info');

  const props = data.features[0].properties;

  infoDiv.innerHTML = `
    <b>Информация:</b><br>
    ${Object.entries(props)
      .map(([k, v]) => `${k}: ${v}`)
      .join("<br>")}
  `;

  infoDiv.style.display = 'block';
}