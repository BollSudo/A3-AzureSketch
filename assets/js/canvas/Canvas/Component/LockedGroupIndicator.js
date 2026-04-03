import Konva from "konva";
import AbstractComponent from "./AbstractComponent";

class LockedGroupIndicator extends AbstractComponent {
    constructor(boundingBox) {
        super();
        return new Konva.Rect({
            x: boundingBox.x,
            y: boundingBox.y,
            width: boundingBox.width,
            height: boundingBox.height,
            fill: 'grey',
            stroke: 'rgba(0,0,0,0.5)',
            strokeWidth: 2,
            dash: [10, 5],
            opacity: 0.3,
            name: 'group-background',
            listening: false
        });
    }
}

export default LockedGroupIndicator;