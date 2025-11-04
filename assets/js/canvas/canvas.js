import '../../styles/canvas.css';
import '../../styles/contextmenu.css';
import {setupToolbar} from "./toolbar.js";
import CanvasManager from "./Canvas/CanvasManager.js";
import EventManager from "./Canvas/EventManager.js";

setupToolbar();
new CanvasManager('canvas-container');
new EventManager();