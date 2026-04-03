import Position from "../../Geometry2D/Position";

/**
 * Returns the center of a rectangle.
 * @param {Number} rectX x coordinate of the rectangle (topleft)
 * @param {Number} rectY y coordinate of the rectangle (topleft)
 * @param {Number} rectWidth width of the rectangle
 * @param {Number} rectHeight height of the rectangle
 * @returns {Position}
 */
function getRectangleCenter(rectX, rectY, rectWidth, rectHeight) {
    return new Position(rectX + rectWidth / 2, rectY + rectHeight / 2);
}

/**
 * Returns true if the point (x, y) is inside the rectangle
 * @param {Number} x
 * @param {Number} y
 * @param {Number} rectX x coordinate of the rectangle (topleft)
 * @param {Number} rectY y coordinate of the rectangle (topleft)
 * @param {Number} rectWidth width of the rectangle
 * @param {Number} rectHeight height of the rectangle
 * @returns {boolean}
 */
function pointInRect(x, y, rectX, rectY, rectWidth, rectHeight) {
    return x >= rectX && x <= rectX + rectWidth &&
        y >= rectY && y <= rectY + rectHeight;
}

/**
 * Returns true if the point (x, y) is inside the ellipse
 * @param {Number} x
 * @param {Number} y
 * @param {Number} cx x coordinate of the ellipse (center)
 * @param {Number} cy y coordinate of the ellipse (center)
 * @param {Number} rx radius of the ellipse (x)
 * @param {Number} ry radius of the ellipse (y)
 * @returns {boolean}
 */
function pointInEllipse(x, y, cx, cy, rx, ry) {
    const dx = x - cx;
    const dy = y - cy;
    return (dx*dx)/(rx*rx) + (dy*dy)/(ry*ry) <= 1 && (dx*dx)/(rx*rx) + (dy*dy)/(ry*ry) >= 0;
}

/**
 * Returns the intersection point of a line and a rectangle
 * The first end of the line is (x1, y1) is the center of the rectangle
 * The second end of the line is (x2, y2)
 * t is the parametric parameter for the line
 * A point on the line is given by (x1 + t*(x2-x1), y1 + t*(y2-y1)) with 0 <= t <= 1
 * @param {Number} rectX x coordinate of the rectangle
 * @param {Number} rectY y coordinate of the rectangle
 * @param {Number} rectWidth width of the rectangle
 * @param {Number} rectHeight height of the rectangle
 * @param {Number} x1 x coordinate for the first end of the line (center of rect)
 * @param {Number} y1 y coordinate for the first end of the line (center of rect)
 * @param {Number} x2 x coordinate for the second end of the line
 * @param {Number} y2 y coordinate for the second end of the line
 * @returns {Position} the intersection point of the line and the rectangle, or null if there is no intersection
 */
function rectLineIntersection(rectX, rectY, rectWidth, rectHeight, x1, y1, x2, y2) {
    const left = rectX;
    const right = rectX + rectWidth;
    const top = rectY;
    const bottom = rectY + rectHeight;

    // Vertical edges
    for (const xEdge of [left, right]) {
        if (x2 - x1 === 0) continue;
        const t = (xEdge - x1) / (x2 - x1);
        if (t > 0) {
            const y = y1 + t * (y2 - y1);
            if (y >= top && y <= bottom) return new Position(xEdge, y);
        }
    }

    // Horizontal edges
    for (const yEdge of [top, bottom]) {
        if (y2 - y1 === 0) continue;
        const t = (yEdge - y1) / (y2 - y1);
        if (t > 0) {
            const x = x1 + t * (x2 - x1);
            if (x >= left && x <= right) return new Position(x, yEdge);
        }
    }

    return null;
}

/**
 * Returns the intersection point of a line and an ellipse
 * The first end of the line is (x1, y1) is the center of the ellipse
 * The second end of the line is (x2, y2)
 * t is the parametric parameter for the line
 * A point on the line is given by (x1 + t*(x2-x1), y1 + t*(y2-y1)) with 0 <= t <= 1
 * @param {Number} cx x coordinate of the ellipse (center)
 * @param {Number} cy y coordinate of the ellipse (center)
 * @param {Number} rx radius of the ellipse (x)
 * @param {Number} ry radius of the ellipse (y)
 * @param {Number} x1 x coordinate for the first end of the line (center of ellipse)
 * @param {Number} y1 y coordinate for the first end of the line (center of ellipse)
 * @param {Number} x2 x coordinate for the second end of the line
 * @param {Number} y2 y coordinate for the second end of the line
 * @returns {Position} the intersection point of the line and the rectangle, or null if there is no intersection
 */
function ellipseLineIntersection(cx, cy, rx, ry, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;

    const A = dx*dx / (rx*rx) + dy*dy / (ry*ry);
    const B = 2 * ((x1 - cx) * dx / (rx*rx) + (y1 - cy) * dy / (ry*ry));
    const C = ((x1 - cx)*(x1 - cx)) / (rx*rx) + ((y1 - cy)*(y1 - cy)) / (ry*ry) - 1;

    const discriminant = B*B - 4*A*C;
    if (discriminant < 0) return null;

    const sqrtD = Math.sqrt(discriminant);
    const t1 = (-B + sqrtD) / (2*A);
    const t2 = (-B - sqrtD) / (2*A);

    let t = Math.min(t1 > 0 ? t1 : Infinity, t2 > 0 ? t2 : Infinity);
    if (!isFinite(t)) return null;

    return new Position(x1 + t*dx, y1 + t*dy);
}

/**
 * Returns true if two axis-aligned ellipses overlap, false otherwise
 * Ellipses defined by center (cx, cy) and radii (rx, ry)
 */
function ellipsesOverlap(
    cx1, cy1, rx1, ry1,
    cx2, cy2, rx2, ry2
) {
    const dx = cx1 - cx2;
    const dy = cy1 - cy2;

    return (
        (dx * dx) / ((rx1 + rx2) * (rx1 + rx2)) +
        (dy * dy) / ((ry1 + ry2) * (ry1 + ry2))
    ) <= 1;
}

/**
 * Returns true if two axis-aligned rectangle overlap, false otherwise
 * Rectangles defined by center (cx, cy) and sizes (width, height)
 */
function rectsOverlap(
    cx1, cy1, width1, height1,
    cx2, cy2, width2, height2
) {
    const hx1 = width1 / 2;
    const hy1 = height1 / 2;
    const hx2 = width2 / 2;
    const hy2 = height2 / 2;
    return (
        Math.abs(cx1 - cx2) <= (hx1 + hx2) &&
        Math.abs(cy1 - cy2) <= (hy1 + hy2)
    );
}

/**
 * Return true if an axis-aligned ellipse and an axis-aligned rectangle overlap, false otherwise
 * Ellipse: center (ecx, ecy), radii (rx, ry)
 * Rect: center (rcx, rcy), sizes (width, height)
 */
function ellipseRectOverlap(
    ecx, ecy, rx, ry,
    rcx, rcy, width, height
) {
    const hx = width / 2;
    const hy = height / 2;

    // Find closest point on rectangle to ellipse center
    const closestX = Math.max(rcx - hx, Math.min(ecx, rcx + hx));
    const closestY = Math.max(rcy - hy, Math.min(ecy, rcy + hy));

    // Check if that point is inside the ellipse
    const dx = closestX - ecx;
    const dy = closestY - ecy;

    return (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) <= 1;
}

export {pointInRect, pointInEllipse, rectLineIntersection, ellipseLineIntersection, getRectangleCenter, ellipsesOverlap, rectsOverlap, ellipseRectOverlap}