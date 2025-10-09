import ShapeType from "../ShapeType.js";

// utilitaire pour injecter les icones dans une balise svg
const SVG_NS = "http://www.w3.org/2000/svg";
const svgShapeIconInjectors = {
    [ShapeType.RECT]: (svgTag) => {
        const rect = document.createElementNS(SVG_NS, 'rect');
        rect.setAttribute('x', '2');
        rect.setAttribute('y', '5');
        rect.setAttribute('width', '20');
        rect.setAttribute('height', '14');
        svgTag.appendChild(rect);
    },
    [ShapeType.SQUARE]: (svgTag) => {
        const square = document.createElementNS(SVG_NS, 'rect');
        square.setAttribute('x', '5');
        square.setAttribute('y', '5');
        square.setAttribute('width', '14');
        square.setAttribute('height', '14');
        svgTag.appendChild(square);
    },
    [ShapeType.CIRCLE]: (svgTag) => {
        const circle = document.createElementNS(SVG_NS, 'circle');
        circle.setAttribute('cx', '12');
        circle.setAttribute('cy', '12');
        circle.setAttribute('r', '6');
        svgTag.appendChild(circle);
    },
    [ShapeType.ELLIPSE]: (svgTag) => {
        const ellipse = document.createElementNS(SVG_NS, 'ellipse');
        ellipse.setAttribute('cx', '12');
        ellipse.setAttribute('cy', '12');
        ellipse.setAttribute('rx', '8');
        ellipse.setAttribute('ry', '5');
        svgTag.appendChild(ellipse);
    },
    [ShapeType.LINE]: (svgTag) => {
        const line = document.createElementNS(SVG_NS, 'line');
        line.setAttribute('x1', '4');
        line.setAttribute('y1', '20');
        line.setAttribute('x2', '20');
        line.setAttribute('y2', '4');
        line.setAttribute('stroke-linecap', 'round');
        svgTag.appendChild(line);
    },
};

export default svgShapeIconInjectors