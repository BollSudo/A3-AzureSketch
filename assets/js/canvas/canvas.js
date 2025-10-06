import Konva from 'konva';
import ShapeFactory from "./Shape/ShapeFactory.js";
import Position from "./Geometry2D/Position.js";
import ShapeType from "./Shape/ShapeType.js";

// VERSION TEST avec formes
console.log(Konva.version);

const container= document.getElementById('canvas-container');
let CURRENT_SHAPE = ShapeType.ELLIPSE;
let isDrawing = false;
let currentShape = null;
let startPosition = null;

// Création du STAGE
const stage = new Konva.Stage({
    container: 'canvas-container',
    width: container.clientWidth,
    height: container.clientHeight,
    draggable: false,
});

// Création du LAYER
const layer = new Konva.Layer();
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

stage.on('mousedown', (e) => {
    if (CURRENT_SHAPE === null) {
        return;
    }
    isDrawing = true;
    startPosition = getTransformedPointer();
    const shapeFactory = new ShapeFactory();
    currentShape = shapeFactory.createShape(CURRENT_SHAPE, startPosition, {});
    layer.add(currentShape);
});

stage.on('mousemove', (e) => {
    if (!isDrawing) return;

    const pos = getTransformedPointer();

    const ShapeStrategyClass = ShapeFactory.strategies[CURRENT_SHAPE];
    if (!ShapeStrategyClass) return;
    const shapeStrategy = new ShapeStrategyClass();
    shapeStrategy.update(currentShape, startPosition, pos);

    layer.batchDraw();
});

stage.on('mouseup', () => {
    isDrawing = false;
});


function getTransformedPointer() {
    const pointer = stage.getPointerPosition();
    return new Position(
        (pointer.x - stage.x()) / stage.scaleX(),
        (pointer.y - stage.y()) / stage.scaleY()
    );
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
