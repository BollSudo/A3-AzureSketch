import Konva from 'konva';

// VERSION TEST

const container= document.getElementById('canvas-container');
let CURRENT_SHAPE = "rect";
let isDrawing = false;
let rect;

// Création du STAGE
const stage = new Konva.Stage({
    container: 'canvas-container',
    width: container.clientWidth,
    height: container.clientHeight,
    draggable: false,
});

// Création du LAYER
const layer = new Konva.Layer();

// Dessiner les FORMES
const circle = new Konva.Circle({
    x: stage.width() / 2,
    y: stage.height() / 2,
    radius: 70,
    fill: 'rgba(255, 0, 0, 0.5)', // <-- 0.5 = 50% opacity
    stroke: 'black',
    strokeWidth: 4,
});

const circle2 = new Konva.Circle({
    x: stage.width() / 2,
    y: stage.height() / 2,
    radius: 70,
    fill: 'rgba(0, 0, 255, 0.5)', // <-- 0.5 = 50% opacity
    stroke: 'black',
    strokeWidth: 4,
});


circle.draggable(true);

// Ajouter les formes au layer
layer.add(circle2);
layer.add(circle);

// Ajouter le layer au stage
stage.add(layer);

// LISTENERS
stage.on('wheel', (e) => {
    e.evt.preventDefault();
    const oldScale = stage.scaleX();
    const pointer = stage.getPointerPosition();
    const scaleBy = 1.05;
    const direction = e.evt.deltaY > 0 ? 1 / scaleBy : scaleBy;
    const newScale = oldScale * direction;

    const mousePointTo = {
        x: (pointer.x - stage.x()) / oldScale,
        y: (pointer.y - stage.y()) / oldScale,
    };

    stage.scale({ x: newScale, y: newScale });

    const newPos = {
        x: pointer.x - mousePointTo.x * newScale,
        y: pointer.y - mousePointTo.y * newScale,
    };

    stage.position(newPos);
    stage.batchDraw();
});









function drawRectangle() {
    const currPos = getTransformedPointer();
    rect = new Konva.Rect({
        x: currPos.x,
        y: currPos.y,
        width: 0,
        height: 0,
        fill: 'rgba(0, 0, 255, 0.3)',
        stroke: 'black',
        strokeWidth: 2,
    });
    layer.add(rect);
}

stage.on('mousedown', (e) => {
    if (CURRENT_SHAPE === null) {
        return;
    }
    isDrawing = true;
    drawRectangle();
});


stage.on('mousemove', (e) => {
    if (!isDrawing) return;

    const pos = getTransformedPointer();

    // Update rectangle width and height
    rect.width(pos.x - rect.x());
    rect.height(pos.y - rect.y());

    layer.batchDraw();
});


stage.on('mouseup', () => {
    isDrawing = false;
});



function getTransformedPointer() {
    const pointer = stage.getPointerPosition();
    return {
        x: (pointer.x - stage.x()) / stage.scaleX(),
        y: (pointer.y - stage.y()) / stage.scaleY(),
    };
}

// STOCKER
const json = stage.toJSON();

// RESTAURER
// var json =
//     '{"attrs":{"width":578,"height":200},"className":"Stage","children":[{"attrs":{},"className":"Layer","children":[{"attrs":{"x":100,"y":100,"sides":6,"radius":70,"fill":"red","stroke":"black","strokeWidth":4},"className":"RegularPolygon"}]}]}';
//
// var stage = Konva.Node.create(json, 'container');


// Function to make the stage responsive
window.addEventListener('resize', () => {
    const container = document.getElementById('canvas-container');
    stage.width(container.clientWidth); stage.height(container.clientHeight);
    stage.batchDraw();
});
