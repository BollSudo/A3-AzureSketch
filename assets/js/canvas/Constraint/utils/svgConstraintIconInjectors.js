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
        const path = document.createElementNS(SVG_NS, 'path');
        path.setAttribute('d',
            'M3 3 L9 3 L9 9 L3 9 Z ' +
            'M15 15 L21 15 L21 21 L15 21 Z ' +
            'M9 9 L15 15 ' +
            'M9 9 L11 8 ' +
            'M9 9 L10 11 ' +
            'M15 15 L13 16 ' +
            'M15 15 L14 13'
        );
        path.setAttribute('fill', 'none');
        path.setAttribute('stroke', 'currentColor');
        path.setAttribute('stroke-width', '2');
        path.setAttribute('stroke-linecap', 'round');
        path.setAttribute('stroke-linejoin', 'round');
        svgTag.appendChild(path);
    },
};

export default svgConstraintIconInjectors


