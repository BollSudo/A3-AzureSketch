import '../../styles/canvas.css';
import '../../styles/contextmenu.css';
import { enableInlineEdit } from './titleEditor';
import {setupToolbar} from "./toolbar.js";
import CanvasManager from "./Canvas/CanvasManager.js";
import EventManager from "./Canvas/EventManager.js";
import {debounce} from "../utils/performance";
import {setupConstraintsTools} from "./constraintsTools";
import canvasState from "./Canvas/CanvasState";
import KeyboardShortcutsHandler, { isTypingInEditableElement } from "./KeyboardShortcutsHandler";
import LocalSaver from "./Canvas/Saver/LocalSaver";
import RemoteSaver from "./Canvas/Saver/RemoteSaver";
import {getCanvasJsonDataFromLocal} from "../utils/localStorage";
import {enableFileExportAsImage, enableFileExportAsJson} from "./fileExportManager";
import {MessageFlashTypes, showClientFlashMessage} from "../flash";

setupToolbar();
setupConstraintsTools();

const canvas = document.getElementById('canvas-container');
if (canvas) {
    canvas.classList.add('canvas-stage');
}
const saveBtn = document.getElementById('save-btn');
const exportAsJsonBtn = document.getElementById('btn-export-json');
const exportAsPngBtn = document.getElementById('btn-export-png');
const exportAsJpegBtn = document.getElementById('btn-export-jpeg');
const importJsonBtn = document.getElementById('btn-import-json');
const importJsonInput = document.getElementById('input-import-json');

/**
 * Retrieves Canvas Json Data provided by server in twig template
 * @returns {null|string}
 */
function getCanvasJsonDataFromTemplate() {
    return canvas.dataset.canvasJson === 'null' ? null : canvas.dataset.canvasJson
}


let canvasDataJson;
if (!userIsConnected) {
    canvasDataJson =  getCanvasJsonDataFromLocal() ?? getCanvasJsonDataFromTemplate();
} else {
    canvasDataJson = getCanvasJsonDataFromTemplate();
    enableInlineEdit('title-editor-container');
}

const canvasId = canvas.dataset.canvasId;
const saver = userIsConnected ? new RemoteSaver() : new LocalSaver();
const manager = new CanvasManager(canvas.id, canvasId, saver);
try {
    const canvasData = manager.process(canvasDataJson)
    manager.initialize(canvasData);
    if (APP_DEBUG) {
        manager.setupDebugTools();
    }
} catch (e) {
    // if local data is corrupted somehow --> reload blank canvas
    if (!userIsConnected) manager.initialize(null);
    else console.error("Error while loading remote canvas Data : " + e);
}

window.eventManager = new EventManager();
KeyboardShortcutsHandler.setup();

enableFileExportAsJson(manager, exportAsJsonBtn);
enableFileExportAsImage(manager, exportAsPngBtn, "png");
enableFileExportAsImage(manager, exportAsJpegBtn, "jpeg")

// Import button
importJsonBtn?.addEventListener('click', () => importJsonInput.click());
importJsonInput?.addEventListener('change', debounce((e) => handleJsonFileImport(e), 500))

// Save button
saveBtn?.addEventListener('click', debounce(() => manager.save(true), 500));

window.addEventListener("keydown", (e) => {
    if (isTypingInEditableElement()) return;

    if (e.ctrlKey && e.key === "z") {
        e.preventDefault();
        canvasState.undo();
    }

    if (e.ctrlKey && e.key === "y") {
        e.preventDefault();
        canvasState.redo();
    }
});

function handleJsonFileImport(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
        const jsonContent = e.target.result;
        try {
            manager.importFromJson(jsonContent);
            window.eventManager = new EventManager();
            showClientFlashMessage("Importation réussie", MessageFlashTypes.SUCCESS);
        } catch (e) {
            showClientFlashMessage("Le fichier JSON est invalide", MessageFlashTypes.DANGER);
        }
    };
    reader.readAsText(file);
}