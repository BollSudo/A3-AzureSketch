import Konva from "konva";
import AbstractComponent from "./AbstractComponent";

class SelectionRect extends AbstractComponent {
    constructor() {
        super();
        return new Konva.Rect({fill: 'rgba(0,0,255,0.10)', visible: false, name: 'selection-rect'});
    }
}

export default SelectionRect;