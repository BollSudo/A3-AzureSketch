import ShapeType from "./Shape/ShapeType.js";
import svgShapeIconInjectors from "./Shape/utils/svgShapeIconInjectors.js";
import canvasState from "./Canvas/CanvasState.js";
import ToolType from "./Tool/ToolType.js";
import svgToolIconInjectors from "./Tool/utils/svgToolIconInjectors.js";
import constraintVisualizer from "./Constraint/ConstraintVisualizer";
import { updateConstraintLabel, openConstraintPopup } from "./constraintsTools";
import TextStrategy from "./Shape/Strategy/TextStrategy.js";
import { commitTextFontSize } from "./textFontSizeSync.js";
import {
    collectShapeColorTargets,
    snapshotFillState,
    snapshotStrokeState,
    syncColorPickersFromCanvas,
    refreshEditingTextAppearance,
    applyStrokePreviewToNode,
} from "./shapeColorSync.js";
import SetShapesFillCommand from "./Command/SetShapesFillCommand.js";
import SetShapesStrokeCommand from "./Command/SetShapesStrokeCommand.js";

const FONT_SIZE_PRESETS = [8, 10, 12, 14, 16, 18, 20, 24, 28, 32, 36, 48, 64, 72];

/** Infobulle au survol : description + raccourci clavier (voir activateToolByKey). */
function toolTooltip(description, shortcutLetter) {
    const k = (shortcutLetter || '').length ? shortcutLetter.toUpperCase() : '';
    return k ? `${description} (${k})` : description;
}

const ACTION_TOOLTIPS = {
    [ToolType.SELECT]: toolTooltip('Sélectionner et déplacer les objets', 's'),
    [ToolType.DELETE]: toolTooltip('Supprimer les objets sélectionnés', 'd'),
    [ToolType.CONSTRAINT]: toolTooltip('Créer ou éditer des contraintes entre objets', 'c'),
};

const SHAPE_TOOLTIPS = {
    [ShapeType.RECT]: toolTooltip('Dessiner un rectangle', 'r'),
    [ShapeType.ELLIPSE]: toolTooltip('Dessiner une ellipse', 'e'),
    [ShapeType.LINE]: toolTooltip('Dessiner une ligne', 'l'),
    [ShapeType.TEXT]: toolTooltip('Placer une zone de texte', 't'),
};

const CONSTRAINT_VISUALIZER_TOOLTIP = toolTooltip(
    'Afficher les contraintes associées au survol des objets',
    'v'
);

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
    const hint = SHAPE_TOOLTIPS[shapeName];
    if (hint) {
        button.title = hint;
    }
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
    const hint = ACTION_TOOLTIPS[actionName];
    if (hint) {
        button.title = hint;
    }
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
    canvasState.stage.fire("toolchange", { type: toolType, preserveSelection: false });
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

function syncFontSizeInputFromCanvas() {
    const input = document.getElementById("text-font-size-input");
    const preset = document.getElementById("text-font-size-preset");
    if (!input) return;

    const w = TextStrategy.currentEditingWrapper;
    if (w?.isEditing && w.textNode) {
        input.value = String(w.textNode.fontSize());
        if (preset) preset.value = "";
        return;
    }

    const nodes = canvasState.transformer?.nodes() || [];
    const texts = nodes.filter((n) => n.getClassName?.() === "Text");
    if (texts.length === 1) {
        input.value = String(texts[0].fontSize());
    } else if (texts.length > 1) {
        const sizes = [...new Set(texts.map((t) => t.fontSize()))];
        input.value = sizes.length === 1 ? String(sizes[0]) : "";
    } else {
        input.value = String(canvasState.textFontSize);
    }
    if (preset) preset.value = "";
}

function setupTextFontSizeControls() {
    const input = document.getElementById("text-font-size-input");
    const preset = document.getElementById("text-font-size-preset");
    if (!input || !preset) return;

    FONT_SIZE_PRESETS.forEach((n) => {
        const opt = document.createElement("option");
        opt.value = String(n);
        opt.textContent = String(n);
        preset.appendChild(opt);
    });

    input.value = String(canvasState.textFontSize);

    const commitFromInput = () => {
        if (input.value === "") {
            input.value = String(canvasState.textFontSize);
            return;
        }
        const px = commitTextFontSize(input.value);
        input.value = String(px);
        preset.value = "";
    };

    input.addEventListener("change", commitFromInput);
    input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            commitFromInput();
            input.blur();
        }
    });

    preset.addEventListener("change", () => {
        if (!preset.value) return;
        input.value = preset.value;
        const px = commitTextFontSize(preset.value);
        input.value = String(px);
        preset.value = "";
    });
}

/**
 * Call after the Konva stage exists (e.g. after CanvasManager.initialize).
 */
function attachTextFontSizeStageListeners() {
    const stage = canvasState.stage;
    if (!stage) return;
    stage.off("ui:refresh-font-toolbar");
    stage.on("ui:refresh-font-toolbar", () => {
        syncFontSizeInputFromCanvas();
        syncColorPickersFromCanvas();
    });
}

/** Switch to the selection tool after creating text; keeps current transformer selection. */
function activateSelectToolAfterTextCreation() {
    const btn = document.getElementById(`tool-${ToolType.SELECT}-btn`);
    if (!btn || !canvasState.stage) return;
    document.querySelectorAll('.tool-shape-btn, .tool-action-btn:not(#constraint-visualizer-toggle)').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    canvasState.activeShapeTool = null;
    canvasState.activeActionTool = ToolType.SELECT;
    canvasState.constraintType = null;
    updateConstraintLabel();
    canvasState.stage.fire('toolchange', { type: ToolType.SELECT, preserveSelection: true });
}

function attachSelectToolAfterTextListener() {
    const stage = canvasState.stage;
    if (!stage) return;
    stage.off('ui:select-tool-after-text');
    stage.on('ui:select-tool-after-text', activateSelectToolAfterTextCreation);
}

function addListenersToColorPickers() {
    const fillColorPicker = document.getElementById('fill-color-picker');
    fillColorPicker.value = canvasState.fillColor;
    const strokeColorPicker = document.getElementById('stroke-color-picker');
    strokeColorPicker.value = canvasState.strokeColor;

    let fillPickerSession = null;
    let strokePickerSession = null;

    fillColorPicker.addEventListener('input', (e) => {
        const v = e.target.value;
        const targets = collectShapeColorTargets();
        if (targets.length) {
            if (!fillPickerSession) {
                fillPickerSession = {
                    snapshot: snapshotFillState(targets),
                    defaultFill: canvasState.fillColor,
                };
            }
            targets.forEach((n) => n.fill(v));
            canvasState.fillColor = v;
            canvasState.layer.batchDraw();
            canvasState.transformer?.forceUpdate?.();
            refreshEditingTextAppearance();
        } else {
            applyFillColorToAllNextForm(v);
        }
    });

    fillColorPicker.addEventListener('change', (e) => {
        const v = e.target.value;
        const targets = collectShapeColorTargets();
        if (targets.length && fillPickerSession) {
            canvasState.execute(
                new SetShapesFillCommand(fillPickerSession.snapshot, v, fillPickerSession.defaultFill)
            );
        }
        fillPickerSession = null;
        if (canvasState.stage) syncColorPickersFromCanvas();
    });

    strokeColorPicker.addEventListener('input', (e) => {
        const v = e.target.value;
        const targets = collectShapeColorTargets();
        if (targets.length) {
            if (!strokePickerSession) {
                strokePickerSession = {
                    snapshot: snapshotStrokeState(targets),
                    defaultStroke: canvasState.strokeColor,
                };
            }
            targets.forEach((n) => applyStrokePreviewToNode(n, v));
            canvasState.strokeColor = v;
            canvasState.layer.batchDraw();
            canvasState.transformer?.forceUpdate?.();
        } else {
            applyStrokeColorToAllNextForm(v);
        }
    });

    strokeColorPicker.addEventListener('change', (e) => {
        const v = e.target.value;
        const targets = collectShapeColorTargets();
        if (targets.length && strokePickerSession) {
            canvasState.execute(
                new SetShapesStrokeCommand(strokePickerSession.snapshot, v, strokePickerSession.defaultStroke)
            );
        }
        strokePickerSession = null;
        if (canvasState.stage) syncColorPickersFromCanvas();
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
    setupTextFontSizeControls();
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
    button.title = CONSTRAINT_VISUALIZER_TOOLTIP;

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

export { setupToolbar, activateToolByKey, attachTextFontSizeStageListeners, attachSelectToolAfterTextListener }

