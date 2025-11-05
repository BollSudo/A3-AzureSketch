import canvasState from "../CanvasState.js";
import Konva from "konva";
import {LOCK_SVG, UNLOCK_SVG} from "../constants/svg";

class LockHandler {
    constructor() {
        this.attachLockIconEvents();
        this.attachTransformerEvents();
    }

    attachLockIconEvents() {
        const lockIcon = canvasState.lockIcon;
        if (!lockIcon) {
            console.error("Error attaching events in " + this.constructor.name);
            return;
        }

        lockIcon.on('mouseenter', function() {
            this.strokeWidth(2);
            this.fill(this.fill() === '#666666' ? '#888888' : '#FFED4E');
            canvasState.layer.batchDraw();
        });

        lockIcon.on('mouseleave', function() {
            this.strokeWidth(1.5);
            const isLocked = canvasState.currentSelectedGroup ? canvasState.currentSelectedGroup.getAttr('locked') : false;
            this.fill(isLocked ? '#666666' : '#FFD700');
            canvasState.layer.batchDraw();
        });

        lockIcon.on("click", () => {
            this.lockSelection();
        });
    }

    attachTransformerEvents() {
        const transformer = canvasState.transformer;
        if (!transformer) {
            console.error("Error attaching events in " + this.constructor.name);
            return;
        }

        transformer.on('transform', () => this.updateLockIcon(canvasState.currentSelectedGroup));
        transformer.on('dragmove', () => this.updateLockIcon(canvasState.currentSelectedGroup));
    }

    lockSelection() {
        const nodes = canvasState.transformer.nodes();
        if (nodes.length > 1) {
            const tempGroup = new Konva.Group();
            canvasState.layer.add(tempGroup);

            nodes.forEach(node => {
                const absolutePos = node.getAbsolutePosition();
                node.setAttr('lockOriginalPos', absolutePos);
                node.moveTo(tempGroup);
                node.setAbsolutePosition(absolutePos);
            });

            const group = new Konva.Group({
                draggable: true,
                name: "locked-group"
            });
            canvasState.layer.add(group);

            nodes.forEach(node => {
                const originalPos = node.getAttr('lockOriginalPos');
                node.moveTo(group);
                node.setAttr('lockOriginalPos', null);
            });

            tempGroup.destroy();

            canvasState.transformer.nodes([group]);
            canvasState.currentSelectedGroup = group;
            this.applyLockState(true);
            return;
        }

        if (nodes.length === 1 && canvasState.currentSelectedGroup) {
            const isLocked = canvasState.currentSelectedGroup.getAttr("locked");
            this.applyLockState(!isLocked);
        }

    }

    updateLockIcon(currentSelectedGroup) {
        const nodes = canvasState.transformer.nodes();
        const shouldShowLock = canvasState.transformer.visible() &&
            (nodes.length > 1 || (currentSelectedGroup && currentSelectedGroup.children.length > 1));

        if (!shouldShowLock) {
            canvasState.lockIcon.visible(false);
            return;
        }

        const isLocked = currentSelectedGroup ? currentSelectedGroup.getAttr('locked') : false;
        canvasState.lockIcon.data(isLocked ? LOCK_SVG : UNLOCK_SVG);
        canvasState.lockIcon.fill(isLocked ? '#666666' : '#FFD700');
        canvasState.lockIcon.stroke(isLocked ? '#333333' : '#B8860B');
        canvasState.lockIcon.visible(true);

        const transformerBox = canvasState.transformer.getClientRect();
        canvasState.lockIcon.position({
            x: transformerBox.x + transformerBox.width + 15,
            y: transformerBox.y - 30
        });

        canvasState.lockIcon.moveToTop();
    };

    applyLockState(isLocked) {
        if (!canvasState.currentSelectedGroup) return;

        canvasState.currentSelectedGroup.setAttr('locked', isLocked);

        if (isLocked) {
            canvasState.currentSelectedGroup.draggable(true);
            canvasState.currentSelectedGroup.children.forEach(child => {
                child.draggable(false);
            });

            canvasState.transformer.nodes([canvasState.currentSelectedGroup]);
            canvasState.transformer.enabledAnchors([]);
            canvasState.transformer.rotateEnabled(false);
        } else {
            const group = canvasState.currentSelectedGroup;
            const children = group.children.slice();
            const groupAbsolutePos = group.getAbsolutePosition();

            children.forEach(child => {
                const childAbsolutePos = child.getAbsolutePosition();
                child.moveTo(canvasState.layer);
                child.setAbsolutePosition({
                    x: childAbsolutePos.x,
                    y: childAbsolutePos.y
                });

                const originalTransform = child.getAttr('originalTransform');
                if (originalTransform) {
                    child.rotation(originalTransform.rotation);
                    child.scaleX(originalTransform.scaleX);
                    child.scaleY(originalTransform.scaleY);
                }

                child.draggable(true);
                child.setAttr('originalTransform', null);
            });

            group.destroy();
            canvasState.currentSelectedGroup = null;

            canvasState.transformer.nodes(children);
            canvasState.transformer.enabledAnchors([
                "top-left", "top-right", "bottom-left", "bottom-right",
                "top-center", "bottom-center", "middle-left", "middle-right"
            ]);
            canvasState.transformer.rotateEnabled(true);

            canvasState.layer.batchDraw();
        }
    };

    unlockSelection() {
        // TODO refactor
    }

    toggleLock(node) {
        // TODO fix & refactor
    }

    // TODO refactor use helper methods below when possible
    isLocked(node) {
        return !!node.getAttr('locked');
    }

    lockNode(node) {
        node.setAttr('locked', true);
        node.listening(false);
        node.draggable(false);
    }

    unlockNode(node) {
        node.setAttr('locked', false);
        node.listening(true);
    }
}

export default LockHandler;
