import ConstraintType from "../Enums/ConstraintType";

// utilitaire pour injecter les icones d'outils dans une balise svg
const SVG_NS = "http://www.w3.org/2000/svg";
const svgConstraintIconInjectors = {
    [ConstraintType.ALIGNMENT.constraints.ALIGN_X_LEFT]: (svgTag) => {
        const path = document.createElementNS(SVG_NS, 'path');
        path.setAttribute('d', 'M4 4h12v6H4z M4 13h8v6H4z');
        path.setAttribute('fill', 'none');
        path.setAttribute('stroke', 'currentColor');
        path.setAttribute('stroke-width', '2');
        path.setAttribute('stroke-linecap', 'round');
        path.setAttribute('stroke-linejoin', 'round');

        svgTag.appendChild(path);
    },
    [ConstraintType.ALIGNMENT.constraints.ALIGN_Y_TOP]: (svgTag) => {
        const path = document.createElementNS(SVG_NS, 'path');
        path.setAttribute('d', 'M4 4h7v14H4z M14 4h7v8h-7z');
        path.setAttribute('fill', 'none');
        path.setAttribute('stroke', 'currentColor');
        path.setAttribute('stroke-width', '2');
        path.setAttribute('stroke-linecap', 'round');
        path.setAttribute('stroke-linejoin', 'round');
        svgTag.appendChild(path);
    },
    [ConstraintType.ALIGNMENT.constraints.ALIGN_X_RIGHT]: (svgTag) => {
        const path = document.createElementNS(SVG_NS, 'path');
        path.setAttribute('d', 'M4 4h12v6h-12z M8 13h8v6h-8z');
        path.setAttribute('fill', 'none');
        path.setAttribute('stroke', 'currentColor');
        path.setAttribute('stroke-width', '2');
        path.setAttribute('stroke-linecap', 'round');
        path.setAttribute('stroke-linejoin', 'round');
        svgTag.appendChild(path);
    },
    [ConstraintType.ALIGNMENT.constraints.ALIGN_Y_BOTTOM]: (svgTag) => {
        const path = document.createElementNS(SVG_NS, 'path');
        path.setAttribute('d', 'M4 4h7v14H4z M14 10h7v8h-7z');
        path.setAttribute('fill', 'none');
        path.setAttribute('stroke', 'currentColor');
        path.setAttribute('stroke-width', '2');
        path.setAttribute('stroke-linecap', 'round');
        path.setAttribute('stroke-linejoin', 'round');
        svgTag.appendChild(path);
    },
    [ConstraintType.CENTERING.constraints.HORIZONTAL_CENTERING]: (svgTag) => {
        const path = document.createElementNS(SVG_NS, 'path');
        path.setAttribute('d', 'M5 5h4v14H5z M15 7h4v10H15z M3 12h18');
        path.setAttribute('fill', 'none');
        path.setAttribute('stroke', 'currentColor');
        path.setAttribute('stroke-width', '2');
        path.setAttribute('stroke-linecap', 'round');
        path.setAttribute('stroke-linejoin', 'round');
        svgTag.appendChild(path);
    },
    [ConstraintType.CENTERING.constraints.VERTICAL_CENTERING]: (svgTag) => {
        const path = document.createElementNS(SVG_NS, 'path');
        path.setAttribute('d', 'M5 5h14v4H5z M7 15h10v4H7z M12 3v18');
        path.setAttribute('fill', 'none');
        path.setAttribute('stroke', 'currentColor');
        path.setAttribute('stroke-width', '2');
        path.setAttribute('stroke-linecap', 'round');
        path.setAttribute('stroke-linejoin', 'round');
        svgTag.appendChild(path);
    },
    [ConstraintType.CONNECTOR.constraints.LINE_CONNECTOR]: (svgTag) => {
        const path = document.createElementNS(SVG_NS, 'path');
        path.setAttribute(
            'd',
            'M4 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0 ' +
            'M14 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0 ' +
            'M10 12h4'
        );
        path.setAttribute('fill', 'none');
        path.setAttribute('stroke', 'currentColor');
        path.setAttribute('stroke-width', '2');
        path.setAttribute('stroke-linecap', 'round');
        path.setAttribute('stroke-linejoin', 'round');
        svgTag.appendChild(path);
    },
    [ConstraintType.CENTERING.constraints.CENTERING_BOTH]: (svg) => {
        const path = document.createElementNS(SVG_NS, 'path');
        path.setAttribute(
            'd',
            'M4 4h16v16H4z M12 8v8 M8 12h8'
        );
        path.setAttribute('fill', 'none');
        path.setAttribute('stroke', 'currentColor');
        path.setAttribute('stroke-width', '2');
        svg.appendChild(path);
    },
    [ConstraintType.DIMENSION.constraints.EQUAL_WIDTH]: (svgTag) => {
        const path = document.createElementNS(SVG_NS, 'path');
        path.setAttribute('d',
            'M3 4 L21 4 L21 9 L3 9 Z ' +
            'M3 15 L21 15 L21 20 L3 20 Z ' +
            'M10 11 L14 11 ' +
            'M10 13 L14 13'
        );
        path.setAttribute('fill', 'none');
        path.setAttribute('stroke', 'currentColor');
        path.setAttribute('stroke-width', '2');
        path.setAttribute('stroke-linecap', 'round');
        path.setAttribute('stroke-linejoin', 'round');
        svgTag.appendChild(path);
    },
    [ConstraintType.DIMENSION.constraints.EQUAL_HEIGHT]: (svgTag) => {
        const path = document.createElementNS(SVG_NS, 'path');
        path.setAttribute('d',
            'M3 3 L8 3 L8 21 L3 21 Z ' +    // rectangle gauche
            'M16 3 L21 3 L21 21 L16 21 Z ' + // rectangle droit
            'M11 9 L11 15 ' +                // premier trait vertical du =
            'M13 9 L13 15'                   // deuxième trait vertical du =
        );
        path.setAttribute('fill', 'none');
        path.setAttribute('stroke', 'currentColor');
        path.setAttribute('stroke-width', '2');
        path.setAttribute('stroke-linecap', 'round');
        path.setAttribute('stroke-linejoin', 'round');
        svgTag.appendChild(path);
    },
    [ConstraintType.DIMENSION.constraints.EQUAL_SIZE]: (svgTag) => {
        const path = document.createElementNS(SVG_NS, 'path');
            path.setAttribute('d',
                'M4 2 L4 20 ' +
                'M2 4 L4 2 L6 4 ' +
                'M4 20 L22 20 ' +
                'M20 18 L22 20 L20 22 ' +
                'M9 6 L18 6 L18 16 L9 16 Z'
            );
        path.setAttribute('fill', 'none');
        path.setAttribute('stroke', 'currentColor');
        path.setAttribute('stroke-width', '2');
        path.setAttribute('stroke-linecap', 'round');
        path.setAttribute('stroke-linejoin', 'round');
        svgTag.appendChild(path);
    },
    [ConstraintType.DISTANCE.constraints.DISTANCE]: (svgTag) => {
        svgTag.setAttribute('viewBox', '0 0 40 40');
        svgTag.setAttribute('width', '40');
        svgTag.setAttribute('height', '40');

        const orbit = document.createElementNS(SVG_NS, 'circle');
        orbit.setAttribute('cx', '20');
        orbit.setAttribute('cy', '20');
        orbit.setAttribute('r', '19');
        orbit.setAttribute('stroke', 'currentColor');
        orbit.setAttribute('stroke-width', '1');
        orbit.setAttribute('stroke-dasharray', '2 2');
        orbit.setAttribute('opacity', '0.3');
        svgTag.appendChild(orbit);

        const radiusLine = document.createElementNS(SVG_NS, 'line');
        radiusLine.setAttribute('x1', '20');
        radiusLine.setAttribute('y1', '20');
        radiusLine.setAttribute('x2', '33.4');
        radiusLine.setAttribute('y2', '6.6');
        radiusLine.setAttribute('stroke', 'currentColor');
        radiusLine.setAttribute('stroke-width', '2.5');
        radiusLine.setAttribute('stroke-dasharray', '3 1');
        svgTag.appendChild(radiusLine);

        const anchor = document.createElementNS(SVG_NS, 'circle');
        anchor.setAttribute('cx', '20');
        anchor.setAttribute('cy', '20');
        anchor.setAttribute('r', '2');
        anchor.setAttribute('fill', 'currentColor');
        svgTag.appendChild(anchor);

        const satellite = document.createElementNS(SVG_NS, 'circle');
        satellite.setAttribute('cx', '33.4');
        satellite.setAttribute('cy', '6.6');
        satellite.setAttribute('r', '2');
        satellite.setAttribute('fill', 'currentColor');
        svgTag.appendChild(satellite);
    },
    [ConstraintType.DIMENSION.constraints.BOX_FIT]: (svgTag) => {
        svgTag.setAttribute('viewBox', '0 0 24 24');
        svgTag.setAttribute('fill', 'none');

        const box = document.createElementNS(SVG_NS, 'rect');
        box.setAttribute('x', '3');
        box.setAttribute('y', '3');
        box.setAttribute('width', '18');
        box.setAttribute('height', '18');
        box.setAttribute('rx', '2');
        box.setAttribute('stroke', 'currentColor');
        box.setAttribute('stroke-width', '1.5');
        box.setAttribute('opacity', '0.5');
        svgTag.appendChild(box);

        const path = document.createElementNS(SVG_NS, 'path');
        path.setAttribute('d',
            'M9 9h6' +
            'M12 9v6' +
            'M3 3 l4 4 M3 7 V3 H7' +
            'M21 21 l-4 -4 M21 17 V21 H17'
        );
        path.setAttribute('stroke', 'currentColor');
        path.setAttribute('stroke-width', '2');
        path.setAttribute('stroke-linecap', 'round');
        path.setAttribute('stroke-linejoin', 'round');
        svgTag.appendChild(path);
    },
};

export default svgConstraintIconInjectors


