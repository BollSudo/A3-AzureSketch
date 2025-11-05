import Konva from "konva";
import {UNLOCK_SVG} from "../constants/svg";
import AbstractComponent from "./AbstractComponent";

class LockIcon extends AbstractComponent{
    constructor() {
        super();
        return new Konva.Path({
            data: UNLOCK_SVG,
            fill: '#d3bc16',
            scaleX: 2,
            scaleY: 2,
            stroke: '#B8860B',
            strokeWidth: 1.5,
            draggable: false,
            name: 'lock-icon',
            visible: false,
            listening: true,
            cursor: 'pointer',
            shadowColor: 'rgba(0,0,0,0.3)',
            shadowBlur: 3,
            shadowOffset: {x: 1, y: 1},
            shadowOpacity: 0.5,
            perfectDrawEnabled: true
        });
    }
}

export default LockIcon;