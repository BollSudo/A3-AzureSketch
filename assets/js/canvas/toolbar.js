import ShapeType from "./Shape/ShapeType.js";
import svgShapeIconInjectors from "./Shape/utils/svgShapeIconInjectors.js";
import canvasState from "./Canvas/CanvasState.js";

const toolShapeButtonTemplate = document.getElementById('tool-shape-template');

function createShapeButtons() {
    const toolShapeContainer = document.getElementById('tool-shape-container');
    for (const shapeName of Object.values(ShapeType)) {
        const shapeButton = createShapeButton(shapeName);
        toolShapeContainer.appendChild(shapeButton);
    }
}

function createShapeButton(shapeName) {
    const clone = toolShapeButtonTemplate.content.cloneNode(true);
    const iconInjectorFn = svgShapeIconInjectors[shapeName];
    const button = clone.querySelector('button.tool-shape-btn');
    button.dataset.shapeName = shapeName;
    const svg = button.querySelector('svg');
    iconInjectorFn(svg);
    return button;
}

function applyFillColorToAll(color) {
    canvasState.layer.getChildren().forEach(node => {
        node.fill(color);
    });
    canvasState.fillColor = color;
}

function applyStrokeColorToAll(color) {
    canvasState.layer.getChildren().forEach(node => {
        node.stroke(color);
    });
    canvasState.strokeColor = color;
}

function addListenersToColorPickers() {
    // je met tout en anglais ?
    // est-ce que je devrais créer les inputs depuis ce fichier avec des templates html ?
    // est-ce que je devrais faire ça dans un autre fichier ?
    const fillColorPicker = document.getElementById('fill-color-picker');
    fillColorPicker.value = canvasState.fillColor;
    const strokeColorPicker = document.getElementById('stroke-color-picker');
    strokeColorPicker.value = canvasState.strokeColor;

    fillColorPicker.addEventListener('input', (e) => {
        applyFillColorToAll(e.target.value)
    });

    strokeColorPicker.addEventListener('input', (e) => {
        applyStrokeColorToAll(e.target.value)
    });
}

function setupToolbar() {
    createShapeButtons();
    addListenersToColorPickers();

    document.querySelectorAll('.tool-shape-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            if (btn.classList.contains('active')) {
                canvasState.activeShapeTool = null;
                btn.classList.remove('active');
            } else {
                document.querySelectorAll('.tool-shape-btn').forEach(button => button.classList.remove('active'));
                canvasState.activeShapeTool = btn.dataset.shapeName;
                btn.classList.add('active');
            }
        });
    });
}


export { setupToolbar }

