import '../../styles/canvas.css';
import '../../styles/contextmenu.css';
import { enableInlineEdit } from './titleEditor';
import {setupToolbar} from "./toolbar.js";
import CanvasManager from "./Canvas/CanvasManager.js";
import EventManager from "./Canvas/EventManager.js";
import {debounce} from "../utils/performance";
import {setupConstraintsTools} from "./constraintsTools";
import canvasState from "./Canvas/CanvasState";

setupToolbar();
setupConstraintsTools();
enableInlineEdit('title-editor-container');

const canvas = document.getElementById('canvas-container');
const saveBtn = document.getElementById('save-btn');
const canvasId = canvas.dataset.canvasId;
const canvasData = canvas.dataset.canvasJson === 'null' ? null : canvas.dataset.canvasJson;

const manager = new CanvasManager(canvas.id, canvasId);
manager.initialize(canvasData);
window.eventManager = new EventManager();


// Save button
saveBtn.addEventListener('click', debounce(() => manager.save(true), 500));

window.addEventListener("keydown", (e) => {
    if (e.ctrlKey && e.key === "z") {
        e.preventDefault();

        if (canvasState.transformer) {
            canvasState.transformer.visible(false);
            canvasState.transformer.nodes([]);
        }

        canvasState.undo();

    }

    if (e.ctrlKey && e.key === "y") {
        e.preventDefault();

        if (canvasState.transformer) {
            canvasState.transformer.visible(false);
            canvasState.transformer.nodes([]);
        }

        canvasState.redo();

  }
});