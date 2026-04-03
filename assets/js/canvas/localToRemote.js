import {getCanvasJsonDataFromLocal} from "../utils/localStorage";

const inputLocalCanvasData = document.getElementsByClassName("input-local-canvas-data")[0];
inputLocalCanvasData.value = getCanvasJsonDataFromLocal() ?? "";