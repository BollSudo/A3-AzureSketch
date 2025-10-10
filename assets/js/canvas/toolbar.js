import ShapeType from "./Shape/ShapeType.js";
import svgShapeIconInjectors from "./Shape/utils/svgShapeIconInjectors.js";
import canvasState from "./Canvas/CanvasState.js";
import ToolType from "./Tool/ToolType.js";
import svgToolIconInjectors from "./Tool/utils/svgToolIconInjectors.js";

const toolShapeButtonTemplate = document.getElementById('tool-shape-template');
const toolActionButtonTemplate = document.getElementById('tool-action-template');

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

function createActionButtons() {
    const toolActionContainer = document.getElementById('tool-action-container');
    if (!toolActionContainer || !toolActionButtonTemplate) {
        return;
    }
    for (const actionName of Object.values(ToolType)) {
        const actionButton = createActionButton(actionName);
        toolActionContainer.appendChild(actionButton);
    }
}

function createActionButton(actionName) {
    const clone = toolActionButtonTemplate.content.cloneNode(true);
    const button = clone.querySelector('button.tool-action-btn');
    button.dataset.actionName = actionName;
    const svg = button.querySelector('svg');
    const iconInjectorFn = svgToolIconInjectors[actionName];
    if (iconInjectorFn) {
        iconInjectorFn(svg);
    }
    return button;
}

function clearAllSelections() {
    // Désactiver tous les outils
    document.querySelectorAll('.tool-shape-btn, .tool-action-btn').forEach(btn => btn.classList.remove('active'));
    canvasState.activeShapeTool = null;
    canvasState.activeActionTool = null;

    // Cacher le transformer
    if (canvasState.transformer) {
        canvasState.transformer.nodes([]);
    }
}

function activateTool(button, toolType, isActionTool) {
    clearAllSelections();
    button.classList.add('active');

    if (isActionTool) {
        canvasState.activeActionTool = toolType;
    } else {
        canvasState.activeShapeTool = toolType;
    }
}

function applyFillColorToAllNextForm(color) {
    canvasState.fillColor = color;
}

function applyStrokeColorToAllNextForm(color) {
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
        applyFillColorToAllNextForm(e.target.value)
    });

    strokeColorPicker.addEventListener('input', (e) => {
        applyStrokeColorToAllNextForm(e.target.value)
    });
}

function setupToolbar() {
    createActionButtons();
    createShapeButtons();
    addListenersToColorPickers();

    // Gestion des clics sur les boutons de formes
    document.querySelectorAll('.tool-shape-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            if (btn.classList.contains('active')) {
                clearAllSelections();
            } else {
                activateTool(btn, btn.dataset.shapeName, false);
            }
        });
    });

    // Gestion des clics sur les boutons d'action
    document.querySelectorAll('.tool-action-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            if (btn.classList.contains('active')) {
                clearAllSelections();
            } else {
                activateTool(btn, btn.dataset.actionName, true);
            }
        });
    });
}


export { setupToolbar }

