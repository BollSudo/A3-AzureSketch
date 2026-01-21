import ToolType from "../ToolType.js";

// utilitaire pour injecter les icones d'outils dans une balise svg
const SVG_NS = "http://www.w3.org/2000/svg";
const svgToolIconInjectors = {
    [ToolType.SELECT]: (svgTag) => {
        const common = {
            stroke: 'currentColor',
            'stroke-width': '2',
            'stroke-linecap': 'round',
            'stroke-linejoin': 'round',
            fill: 'none'
        };

        const points = [
            { x: 7, y: 2 },
            { x: 7, y: 22 },
            { x: 12, y: 16 },
            { x: 19, y: 17 },
        ];

        for (let i = 0; i < points.length; i++) {
            const { x: x1, y: y1 } = points[i];
            const { x: x2, y: y2 } = points[(i + 1) % points.length];

            const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            line.setAttribute('x1', x1);
            line.setAttribute('y1', y1);
            line.setAttribute('x2', x2);
            line.setAttribute('y2', y2);
            Object.entries(common).forEach(([k, v]) => line.setAttribute(k, v));
            svgTag.appendChild(line);
        }
    },
    [ToolType.MOVE]: (svgTag) => {
        // croix avec flèches aux extrémités (outil move obselete pour l'instant)
        const common = { stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', fill: 'none' };
        const lines = [
            // trait vertical
            { x1: 12, y1: 3, x2: 12, y2: 21 },
            // trait horizontal
            { x1: 3, y1: 12, x2: 21, y2: 12 },
            // flèche haut
            { x1: 12, y1: 3, x2: 10, y2: 5 },
            { x1: 12, y1: 3, x2: 14, y2: 5 },
            // flèche bas
            { x1: 12, y1: 21, x2: 10, y2: 19 },
            { x1: 12, y1: 21, x2: 14, y2: 19 },
            // flèche gauche
            { x1: 3, y1: 12, x2: 5, y2: 10 },
            { x1: 3, y1: 12, x2: 5, y2: 14 },
            // flèche droite
            { x1: 21, y1: 12, x2: 19, y2: 10 },
            { x1: 21, y1: 12, x2: 19, y2: 14 },
        ];
        lines.forEach(({ x1, y1, x2, y2 }) => {
            const line = document.createElementNS(SVG_NS, 'line');
            line.setAttribute('x1', String(x1));
            line.setAttribute('y1', String(y1));
            line.setAttribute('x2', String(x2));
            line.setAttribute('y2', String(y2));
            Object.entries(common).forEach(([k, v]) => line.setAttribute(k, v));
            svgTag.appendChild(line);
        });
    },
    [ToolType.DELETE]: (svgTag) => {
        // icone poubelle
        const path = document.createElementNS(SVG_NS, 'path');
        path.setAttribute('d', 'M19 7l-1 12a2 2 0 01-2 2H8a2 2 0 01-2-2L5 7m14 0H5m14 0h-3m-8 0H5m3 0l1-2h6l1 2M10 11v6m4-6v6');
        path.setAttribute('fill', 'none');
        path.setAttribute('stroke', 'currentColor');
        path.setAttribute('stroke-linecap', 'round');
        path.setAttribute('stroke-linejoin', 'round');
        path.setAttribute('stroke-width', '2');
        svgTag.appendChild(path);
    },
    [ToolType.CONSTRAINT]: (svgTag) => {
        const path = document.createElementNS(SVG_NS, "path");
        // Font Awesome Free v7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc.
        path.setAttribute(
            "d",
            "M457.1 206.9C394.6 144.4 301.3 144.4 238.8 206.9C176.3 269.4 176.3 370.7 238.8 433.2C301.3 495.7 394.6 495.7 457.1 433.2C469.6 420.7 489.9 420.7 502.4 433.2C514.9 445.7 514.9 466 502.4 478.5C414.9 566 281.1 566 193.6 478.5C106.1 391 106.1 249.2 193.6 161.7C281.1 74.2 414.9 74.2 502.4 161.7C514.9 174.2 514.9 194.5 502.4 207C489.9 219.5 469.6 219.5 457.1 207z"
        );

        svgTag.setAttribute("viewBox", "0 0 640 640");
        svgTag.setAttribute("width", "24");
        svgTag.setAttribute("height", "24");
        path.setAttribute("fill", "currentColor"); // same as SVG
        path.setAttribute("stroke", "none");
        svgTag.appendChild(path);
    },
    'constraint-visualizer': (svgTag) => {
        const common = {
            stroke: 'currentColor',
            'stroke-width': '2',
            'stroke-linecap': 'round',
            'stroke-linejoin': 'round',
            fill: 'none'
        };

        const path = document.createElementNS(SVG_NS, 'path');
        path.setAttribute('d', 'M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z');
        Object.entries(common).forEach(([k, v]) => path.setAttribute(k, v));

        const circle = document.createElementNS(SVG_NS, 'circle');
        circle.setAttribute('cx', '12');
        circle.setAttribute('cy', '12');
        circle.setAttribute('r', '3');
        Object.entries(common).forEach(([k, v]) => circle.setAttribute(k, v));

        svgTag.appendChild(path);
        svgTag.appendChild(circle);
    }
};

export default svgToolIconInjectors


