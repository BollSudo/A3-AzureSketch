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

function setupToolbar() {
    createShapeButtons();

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

