import ShapeType from "./Shape/ShapeType.js";
import svgShapeIconInjectors from "./Shape/utils/svgShapeIconInjectors.js";
import canvasState from "./Canvas/CanvasState.js";
import ToolType from "./Tool/ToolType.js";
import svgToolIconInjectors from "./Tool/utils/svgToolIconInjectors.js";
import constraintVisualizer from "./Constraint/ConstraintVisualizer";
import { updateConstraintLabel, openConstraintPopup } from "./constraintsTools";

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
    button.id = `tool-${actionName}-btn`;
    button.dataset.actionName = actionName;
    const svg = button.querySelector('svg');
    const iconInjectorFn = svgToolIconInjectors[actionName];
    if (iconInjectorFn) {
        iconInjectorFn(svg);
    }
    return button;
}

function deactivateAllTools() {
    // Désactiver tous les outils
    document.querySelectorAll('.tool-shape-btn, .tool-action-btn:not(#constraint-visualizer-toggle)').forEach(btn => btn.classList.remove('active'));
    canvasState.activeShapeTool = null;
    canvasState.activeActionTool = null;
    canvasState.constraintType = null;
    updateConstraintLabel();
}

function activateTool(button, toolType, isActionTool) {
    deactivateAllTools();
    button.classList.add('active');

    if (isActionTool) {
        canvasState.activeActionTool = toolType;
    } else {
        canvasState.activeShapeTool = toolType;
    }
    canvasState.stage.fire("toolchange", { type: toolType });
}

function setDefaultTool(toolType) {
    const btn = document.getElementById(`tool-${toolType}-btn`)
    btn.classList.add('active');
    canvasState.activeActionTool = toolType;
}

function applyFillColorToAllNextForm(color) {
    canvasState.fillColor = color;
}

function applyStrokeColorToAllNextForm(color) {
    canvasState.strokeColor = color;
}

function addListenersToColorPickers() {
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


function createStrokeWidthSelector() {
    const strokeWidthContainer = document.getElementById('stroke-width-container');
    if (!strokeWidthContainer) return;

    strokeWidthContainer.innerHTML = `
        <div class="flex flex-col items-center w-full">
            <div class="stroke-width-options space-y-1 w-full">
                <div class="stroke-option stroke-option-1" data-width="1">
                    <div class="stroke-line"></div>
                </div>
                <div class="stroke-option stroke-option-2" data-width="2">
                    <div class="stroke-line"></div>
                </div>
                <div class="stroke-option stroke-option-3 active" data-width="3">
                    <div class="stroke-line"></div>
                </div>
                <div class="stroke-option stroke-option-5" data-width="5">
                    <div class="stroke-line"></div>
                </div>
                <div class="stroke-option stroke-option-8" data-width="8">
                    <div class="stroke-line"></div>
                </div>
                <div class="stroke-option stroke-option-10" data-width="10">
                    <div class="stroke-line"></div>
                </div>
            </div>
        </div>
    `;
}

function addListenersToStrokeWidth() {
    const strokeOptions = document.querySelectorAll('.stroke-option');

    strokeOptions.forEach(option => {
        option.addEventListener('click', () => {
            // Retirer la classe active de toutes les options
            strokeOptions.forEach(opt => opt.classList.remove('active'));

            // Ajouter la classe active à l'option cliquée
            option.classList.add('active');

            // Appliquer l'épaisseur
            const width = option.dataset.width;
            applyStrokeWidthToAllNextForm(width);
        });
    });
}

function applyStrokeWidthToAllNextForm(width) {
    canvasState.strokeWidth = parseInt(width);
}

function setupToolbar() {
    createActionButtons();
    createShapeButtons();
    addListenersToColorPickers();
    createStrokeWidthSelector();
    addListenersToStrokeWidth();
    createConstraintVisualizerToggle();
    setDefaultTool(ToolType.SELECT)

    // Gestion des clics sur les boutons de formes
    document.querySelectorAll('.tool-shape-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            if (btn.classList.contains('active')) {
                deactivateAllTools();
            } else {
                activateTool(btn, btn.dataset.shapeName, false);
            }
        });
    });

    // Gestion des clics sur les boutons d'action
    document.querySelectorAll('.tool-action-btn:not(#constraint-visualizer-toggle)').forEach(btn => {
        btn.addEventListener('click', () => {
            if (!btn.classList.contains('active')) {
                deactivateAllTools();
                activateTool(btn, btn.dataset.actionName, true);
            }
        });
    });
}

function createConstraintVisualizerToggle() {
    const toolActionContainer = document.getElementById('tool-action-container');
    const toolActionButtonTemplate = document.getElementById('tool-action-template');
    if (!toolActionContainer || !toolActionButtonTemplate) return;

    const clone = toolActionButtonTemplate.content.cloneNode(true);
    const button = clone.querySelector('button.tool-action-btn');
    button.id = 'constraint-visualizer-toggle';
    button.title = 'Visualiser les contraintes au survol';

    const svg = button.querySelector('svg');
    svgToolIconInjectors['constraint-visualizer'](svg);

    button.addEventListener('click', () => {
        const isEnabled = constraintVisualizer.toggle();
        button.classList.toggle('active', isEnabled);
    });

    toolActionContainer.appendChild(button);
}

function activateToolByKey(key) {
    if (key === 'v') {
        const isEnabled = constraintVisualizer.toggle();
        const toggleBtn = document.getElementById('constraint-visualizer-toggle');
        if (toggleBtn) toggleBtn.classList.toggle('active', isEnabled);
        return true;
    }

    const keyMap = {
        's': { type: ToolType.SELECT, isAction: true },
        'd': { type: ToolType.DELETE, isAction: true },
        'c': { type: ToolType.CONSTRAINT, isAction: true },
        'r': { type: ShapeType.RECT, isAction: false },
        'e': { type: ShapeType.ELLIPSE, isAction: false },
        'l': { type: ShapeType.LINE, isAction: false },
        't': { type: ShapeType.TEXT, isAction: false },
    };
    const config = keyMap[key];
    if (!config) return false;

    let button;
    if (config.isAction) {
        button = document.getElementById(`tool-${config.type}-btn`);
    } else {
        button = document.querySelector(`.tool-shape-btn[data-shape-name="${config.type}"]`);
    }
    if (button) {
        activateTool(button, config.type, config.isAction);
        if (config.type === ToolType.CONSTRAINT) {
            openConstraintPopup();
        }
        return true;
    }
    return false;
}

export { setupToolbar, activateToolByKey }

