import '../../styles/canvas.css';
import {setupToolbar} from "./toolbar.js";
import CanvasManager from "./Canvas/CanvasManager.js";
import EventManager from "./Canvas/EventManager.js";

setupToolbar();
const canvas = document.getElementById('canvas-container');
const saveBtn = document.getElementById('save-btn');
const canvasId = canvas.dataset.canvasId;
const canvasData = canvas.dataset.canvasJson === 'null' ? null : canvas.dataset.canvasJson;

const manager = new CanvasManager(canvas.id, canvasId);
manager.initialize(canvasData);

new EventManager();

// Save button TODO periodic saves or after modification
saveBtn.addEventListener('click', async () => {
    await manager.save();
});
