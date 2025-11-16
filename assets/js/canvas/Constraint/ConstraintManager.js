import ConstraintFactory from "./ConstraintFactory";

class ConstraintManager {
    constructor(canvasState) {
        this.constraintFactory = new ConstraintFactory();
        this.constraints = new Map(); // constraintId -> ConstraintObject
        this.neighbors = new Map();   // sourceId -> [toIds] aka all neighbors of sourceId
        this.indegrees = new Map();   // nodeId -> indegree (number of vertex pointing to node)
        this.canvasState = canvasState;
    }

    addConstraint(type, sourceNode, targetNode) {
        const constraint = this.constraintFactory.createConstraint(type, sourceNode, targetNode);
        if (this._addConstraint(constraint)) {
            constraint.attachTriggers(this.canvasState);
        }
    }

    _addConstraint(constraint) {
        const { sourceId, targetId } = constraint;
        if (sourceId === targetId) {
            console.error(`Rejected self-constraint ${sourceId} → ${targetId}`);
            return false;
        }
        if (!this.checkConstraintGroup(constraint)) {
            console.error('Same group constraint detected... Rejecting constraint: ', constraint);
            return false;
        }
        // store constraint
        this.constraints.set(constraint.id, constraint);

        // neighbors
        if (!this.neighbors.has(sourceId)) this.neighbors.set(sourceId, []);
        this.neighbors.get(sourceId).push(targetId);

        // indegree
        this.indegrees.set(targetId, (this.indegrees.get(targetId) || 0) + 1);
        this.indegrees.set(sourceId, this.indegrees.get(sourceId) || 0);

        // detect cycles (for DAG)
        if (this.hasCycle()) {
            console.error('Constraint cycle detected... Rejecting constraint: ', constraint);
            this.removeConstraint(constraint.id);
            return false;
        }

        return true;
    }

    /**
     * Check whether constraint can be added.
     * @param {Constraint} constraintToAdd
     * @returns {boolean} false if two shapes have two constraints belonging in the same group, true otherwise.
     */
    checkConstraintGroup(constraintToAdd) {
        const { sourceId, targetId } = constraintToAdd;
        const constraints = this.getAllConstraints(sourceId, targetId);
        for (const constraint of constraints) {
            if (constraint.group === constraintToAdd.group) return false;
        }
        return true;
    }

    /**
     * @param sourceId
     * @param targetId
     * @returns {Constraint[]}
     */
    getAllConstraints(sourceId, targetId) {
        return [...this.constraints.values()].filter(c => c.sourceId === sourceId && c.targetId === targetId);
    }

    removeConstraint(id) {
        const constraint = this.constraints.get(id);
        if (!constraint) return;
        const { sourceId, targetId } = constraint;

        this.constraints.delete(id);
        const neighbors = this.neighbors.get(sourceId);

        // update neighbors and indegree
        if (neighbors) {
            this.neighbors.set(sourceId, neighbors.filter(t => t !== targetId));
            this.indegrees.set(targetId, this.indegrees.get(targetId) - 1);
        }
    }

    hasCycle() {
        const visited = new Set();
        const stack = new Set();

        const visit = (node) => {
            if (stack.has(node)) return true;
            if (visited.has(node)) return false;
            visited.add(node);
            stack.add(node);

            const neighbors = this.neighbors.get(node) || [];
            for (const n of neighbors) {
                if (visit(n)) return true;
            }

            stack.delete(node);
            return false;
        };

        for (const node of this.neighbors.keys()) {
            if (visit(node)) return true;
        }

        return false;
    }

    topologicalOrder() {
        const indegree = new Map(this.indegrees);
        const queue = []; // FIFO
        const result = [];

        for (const [node, degree] of indegree.entries()) {
            if (degree === 0) queue.push(node);
        }

        while (queue.length > 0) {
            const node = queue.shift();
            result.push(node);

            for (const neighbor of this.neighbors.get(node) || []) {
                indegree.set(neighbor, indegree.get(neighbor) - 1);
                if (indegree.get(neighbor) === 0) queue.push(neighbor);
            }
        }

        return result;
    }

    solveFrom(sourceId) {
        // TODO :solve all constraint from a node (DAG)
    }

    solve() {
        // TODO: solva all constraints using topological order (DAG)
    }

    save() {
        // TODO: save constraint Data
    }

    load(constraintsData) {
        // TODO: load constraint Data from saved Data
    }
}

export default ConstraintManager;