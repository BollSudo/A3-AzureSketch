import ConstraintType from "./Constraint/Enums/ConstraintType";
import svgConstraintIconInjectors from "./Constraint/utils/svgConstraintIconInjectors";
import canvasState from "./Canvas/CanvasState.js";

const toolActionButtonTemplate = document.getElementById('tool-action-template');
const popup = document.getElementById("constraint-popup");
const closeBtn = document.getElementById("close-constraints-btn");

function setupConstraintsTools() {
    createConstraintButtons();
    addCurrentConstraintLabel();
    attachListeners();
}

function addCurrentConstraintLabel() {
    const toolActionContainer = document.getElementById('tool-action-container');
    const container = document.createElement('div');
    container.id = 'current-constraint-label';
    container.className = 'text-xs text-gray-600 font-medium';
    container.innerText = 'None selected';
    toolActionContainer.appendChild(container);
}

function createConstraintButtons() {
    const constraintContainer = document.getElementById('constraint-popup-container')
    Object.values(ConstraintType).forEach(type => {
        const buttonContainer = createConstraintButtonContainer(type.name);
        constraintContainer.appendChild(buttonContainer);
        Object.values(type.constraints).forEach(constraint => {
            const button = createConstraintButton(constraint);
            buttonContainer.querySelector(`#constraint-${type.name}-button-container`).appendChild(button);
        });
    });
}

function createConstraintButtonContainer(constraintGeneralType) {
    const container = document.createElement('div');
    container.id = `constraint-${constraintGeneralType}-container`;
    container.className = 'flex flex-col space-y-3 bg-gray-50 rounded-lg p-2 w-full';

    const titleContainer = document.createElement('span');
    titleContainer.innerText = constraintGeneralType;
    titleContainer.className = 'text-lg font-semibold';
    container.appendChild(titleContainer);

    const buttonContainer = document.createElement('div');
    buttonContainer.id = `constraint-${constraintGeneralType}-button-container`;
    buttonContainer.className = 'flex flex-wrap items-center gap-2';
    container.appendChild(buttonContainer);

    return container;
}

function createConstraintButton(constraintType) {
    const clone = toolActionButtonTemplate.content.cloneNode(true);
    const button = clone.querySelector('button.tool-action-btn');
    button.dataset.actionName = constraintType;
    button.className = "constraint-btn bg-white w-10 h-10 rounded-md flex justify-center items-center shadow-sm hover:bg-gray-100 transition"
    button.title= constraintType
    const svg = button.querySelector('svg');
    const iconInjectorFn = svgConstraintIconInjectors[constraintType];
    if (iconInjectorFn) {
        iconInjectorFn(svg);
    }

    return button;
}

function attachListeners() {
    const openBtn = document.getElementById("tool-constraint-btn");

    openBtn.addEventListener("click", () => {
        popup.classList.remove("hidden");
        highlightCurrentConstraint();
    });

    closeBtn.addEventListener("click", () => {
        popup.classList.add("hidden");
    });

    popup.addEventListener("click", (e) => {
        if (e.target === popup) popup.classList.add("hidden");
    });

    document.querySelectorAll(".constraint-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            canvasState.constraintType = btn.dataset.actionName;
            highlightCurrentConstraint();
            updateConstraintLabel();
            popup.classList.add("hidden");

            // console.log(canvasState.constraintType);
            // console.log(canvasState.activeActionTool);
        });
    });
}


function highlightCurrentConstraint() {
    document.querySelectorAll(".constraint-btn").forEach((btn) => {
        if (btn.dataset.actionName === canvasState.constraintType) {
            btn.classList.add("ring-2", "ring-blue-500", "bg-blue-50");
        } else {
            btn.classList.remove("ring-2", "ring-blue-500", "bg-blue-50");
        }
    });
}

function updateConstraintLabel() {
    const label = document.getElementById("current-constraint-label");
    label.textContent = canvasState.constraintType ? `Contrainte: ${canvasState.constraintType}` : "Aucune contrainte";
}

export { setupConstraintsTools, updateConstraintLabel };
