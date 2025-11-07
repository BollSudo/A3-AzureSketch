/**
 * Classe representing a constraint
 */
class Constraint {

    /**
     * @param {string} id
     * @param {string} type from ConstraintType
     * @param {string} category from ConstraintCategory
     * @param {string} sourceId uuid of the source node
     * @param {string} targetId uuid of the target node
     * @param {Array} solvers array of solver functions with signature f(sourceNode, targetNode)
     * @param {Array} triggers array of Konva trigger events name from TriggerType
     * @param {int} priority priority of the constraint
     * @param {boolean} isVolatile true if the constraint is volatile
     */
    constructor({ id, type, category, sourceId, targetId, solvers, triggers, priority = 0, isVolatile = false }) {
        this.id = id;
        this.type = type;
        this.category = category;
        this.priority = priority;
        this.sourceId = sourceId;
        this.targetId = targetId;
        this.solvers = solvers; // r-methodes
        this.triggers = triggers // evenements déclencheurs
        this.isVolatile = isVolatile;
    }

    solve(canvasState) {
        const sourceNode = canvasState.stage.findOne(`#${this.sourceId}`);
        const targetNode = canvasState.stage.findOne(`#${this.targetId}`);
        // TODO solver algorithm to choose best solver when model is provided
        this.solvers[0](sourceNode, targetNode);
    }

    attachTriggers(canvasState) {
        const sourceNode = canvasState.stage.findOne(`#${this.sourceId}`);
        // TODO maybe add targetnode Triggers for bidirectional constraints ???
        this.triggers.forEach(trigger => sourceNode.on(trigger, () => {
            this.solve(canvasState);
            canvasState.layer.batchDraw();
        }));
    }

    detachTriggers(canvasState) {
        const sourceNode = canvasState.stage.findOne(`#${this.sourceId}`);
        this.triggers.forEach(trigger => sourceNode.off(trigger));
    }
}

export default Constraint;