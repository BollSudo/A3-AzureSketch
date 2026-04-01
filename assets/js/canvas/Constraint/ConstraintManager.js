import ConstraintFactory from "./Factory/ConstraintFactory";
import Variable from "./Variable";
import canvasState from "../Canvas/CanvasState";
import {isDebuggingRMethod} from "./debug/ConstraintDebugPanel";

class ConstraintManager {
    constructor(canvasState) {
        this.constraintFactory = new ConstraintFactory();
        this.canvasState = canvasState;

        this.variables = new Map();                 // varId -> Variable
        this.constraints = new Map();               // constraintId -> ConstraintObject
        this.variableToConstraints = new Map();     // varId -> Set<constraintId>
        this.constraintToVariable = new Map();      // constraintId -> Set<varId>
    }

    /**
     * Resets completely constraints-variables graph
     */
    reset() {
        this.variables.clear();
        this.constraints.clear();
        this.variableToConstraints.clear();
        this.constraintToVariable.clear();
    }

    /**
     * Registers variable in the variable registry
     * @param {Variable} variable
     */
    registerVariable(variable) {
        this.variables.set(variable.id, variable);

        if (!this.variableToConstraints.has(variable.id)) {
            this.variableToConstraints.set(variable.id, new Set());
        }
    }

    /**
     * Ensures that variable is created and registered if not
     * @param {string} id varId
     * @param value value of variable
     * @param {Konva.Group | Konva.Shape} shape Konva shape or group whose property is linked to variable
     * @returns {Variable}
     */
    ensureVariable(id, value, shape) {
        if (!this.variables.has(id)) {
            const variable = new Variable(id, value, shape);
            this.registerVariable(variable);
        }
        return this.variables.get(id);
    }

    /**
     * Registers contraint in the constraint registry
     * @param {Constraint} constraint
     */
    registerConstraint(constraint) {
        this.constraints.set(constraint.id, constraint);
        this.constraintToVariable.set(constraint.id, new Set());
    }

    /**
     * Links a variable to a constraint and vice versa. Add them in corresponding registries
     * @param {string} varId
     * @param {string} constraintId
     */
    link(varId, constraintId) {
        this.variableToConstraints.get(varId).add(constraintId);
        this.constraintToVariable.get(constraintId).add(varId);
    }

    getConstraint(id) {
        return this.constraints.get(id);
    }

    /**
     * Creates a new constraint between to nodes of a given type and binds the mathematical variables to the nodes
     * @param {string} type
     * @param {Array<Konva.Group | Konva.Shape>} shapes
     * @return {Constraint|null}
     */
    addConstraint(type, shapes) {
        const constraint = this.constraintFactory.createConstraint(type, shapes);
        if (this.canAdd(constraint)) {
            this.constraintFactory.bindConstraint(constraint, shapes);

            // TODO update when done defining all MFR
            if (!this.checkMFR(constraint)) {
                console.warn("DEBUG : Must define all MFR for this constraint")
            }

            return constraint;
        }
        return null;
    }

    /**
     * Binds node property to a variable (creates a new variable if needed)
     * @param {Konva.Group | Konva.Shape} shape
     * @param {string} prop property name in Konva API
     * @param {string[]} triggers event names to listen when binding node to variable
     * @returns {Variable|any}
     */
    bindProperty(shape, prop, triggers) {
        const varId = `${shape.id()}:${prop}`;
        if (this.variables.has(varId)) {
            return this.variables.get(varId);
        }

        const variable = this.ensureVariable(varId, shape.getAttr(prop), shape);

        // Binding Shape to Variable
        for (const trigger of triggers) {
            shape.on(trigger, () => {
                const newVal = shape.getAttr(prop);
                variable.setValue(newVal);
                this.solve(variable);
            });
        }

        shape.on("constraint-apply", () => {
            this.solve(variable);
        });

        // Binding Variable to Shape
        variable.onChange = (newVal) => {
            shape.setAttr(prop, newVal);
        };

        return variable;
    }

    /**
     * Checks whether constraint can be added
     * @param {Constraint} constraint
     * @returns {boolean} true if constraint can be added, false otherwise
     */
    canAdd(constraint) {
        if (!this.checkConstraintGroup(constraint)) {
            console.error('Same group constraint detected... Rejecting constraint: ', constraint);
            return false;
        }
        if (this.hasCycle()) {
            console.error('Constraint cycle detected... Rejecting constraint: ', constraint);
            return false;
        }
        return true;
    }

    /**
     * Check whether constraint group is not in conflict with another constraint.
     * @param {Constraint} constraintToAdd
     * @returns {boolean} false if two shapes have two constraints belonging in the same group, true otherwise.
     */
    checkConstraintGroup(constraintToAdd) {
        const constraints = this.getAllConstraints(constraintToAdd.shapeIds);
        for (const constraint of constraints) {
            if (constraint.group === null) continue;
            if (constraint.group === constraintToAdd.group) return false;
        }
        return true;
    }

    /**
     * Get all constraints that only affect the given shapes (excluding connector lines)
     * @param {string[]} shapeIds
     * @returns {Constraint[]}
     */
    getAllConstraints(shapeIds) {
        return [...this.constraints.values()].filter(constraint =>
            shapeIds.every(id =>  {
                if (id.startsWith("connector-")) return true;
                return constraint.shapeIds.includes(id)
            })
        );
    }

    /**
     * Get all constraints involving a specific shape
     * @param {string} shapeId
     * @returns {Constraint[]}
     */
    getConstraintsForShape(shapeId) {
        return [...this.constraints.values()].filter(
            constraint => constraint.shapeIds.includes(shapeId)
        );
    }

    /**
     * Get all variables associated to a given shape
     * @param {Konva.Node | Konva.Group} shape
     * @returns {Variable[]}
     */
    getAllVariables(shape) {
        return [...this.variables.values()].filter(variable => shape === variable.shape);
    }

    /**
     * Removes all constraints and variables associated to a given shape
     * @param {Konva.Node | Konva.Group} shape
     */
    handleShapeDeletion(shape) {
        this.getAllConstraints([shape.id()]).forEach(constraint => {
            this.removeConstraintAndConnections(constraint.id);
        });
        this.removeRelatedVariable(shape);
    }

    /**
     * Removes all variables associated to a given shape
     * @param {Konva.Node | Konva.Group} shape
     */
    removeRelatedVariable(shape) {
        this.getAllVariables(shape).forEach(variable => this.removeVariable(variable.id));
    }

    /**
     * Removes a constraint and its visual connections from the canvas.
     * @param {string} id The ID of the constraint to remove.
     */
    removeConstraintAndConnections(id) {
        const constraint = this.constraints.get(id);
        if (constraint && constraint.cleanerFn) {
            constraint.cleanerFn(canvasState.stage);
        }
        this.removeConstraint(id);
    }

    /**
     * Removes constraint from registries
     * @param {string} id
     */
    removeConstraint(id) {
        const constraint = this.constraints.get(id);
        if (!constraint) return;
        this.constraintToVariable.delete(id);
        this.variableToConstraints.values().forEach(set => set.delete(id));
        this.constraints.delete(id);
    }

    /**
     * Removes variable from registries
     * @param {string} id
     */
    removeVariable(id) {
        const variable = this.variables.get(id);
        if (!variable) return;
        this.variableToConstraints.delete(id);
        this.constraintToVariable.values().forEach(set => set.delete(id));
        this.variables.delete(id);
    }

    /**
     * Checks whether the current constraint graph contains a cycle.
     * Builds method selections from currently active r-methods and delegates to isAcyclicMethodGraph.
     * @returns {boolean} true if a cycle is detected, false otherwise
     */
    hasCycle() {
        const methodSelections = new Map();
        for (const [cId, constraint] of this.constraints) {
            const solver = constraint.getActiveRMethod();
            if (solver) {
                methodSelections.set(cId, solver);
            }
        }

        if (methodSelections.size === 0) return false;
        return !this.isAcyclicMethodGraph(methodSelections);
    }

    /**
     * Checks whether a given set of method selections forms an acyclic directed method graph.
     * @param {Map<string, object>} methodSelections Map of constraintId → solver.
     * @returns {boolean} true if the method graph is acyclic, false if it contains a cycle
     */
    isAcyclicMethodGraph(methodSelections) {
        const constraintIds = new Set(methodSelections.keys());
        if (constraintIds.size <= 1) return true;

        const edges = new Map();
        const indegree = new Map();

        for (const cId of constraintIds) {
            edges.set(cId, new Set());
            indegree.set(cId, 0);
        }

        for (const [cId, solver] of methodSelections) {
            if (!solver || !solver.outputs) continue;
            for (const outputVar of solver.outputs) {
                const dependents = this.variableToConstraints.get(outputVar.id) || new Set();
                for (const depCId of dependents) {
                    if (depCId === cId || !constraintIds.has(depCId)) continue;
                    if (!edges.get(cId).has(depCId)) {
                        edges.get(cId).add(depCId);
                        indegree.set(depCId, indegree.get(depCId) + 1);
                    }
                }
            }
        }

        // Kahn's algorithm
        const queue = [];
        for (const cId of constraintIds) {
            if (indegree.get(cId) === 0) {
                queue.push(cId);
            }
        }

        let processedCount = 0;
        while (queue.length > 0) {
            const cId = queue.shift();
            processedCount++;
            for (const next of edges.get(cId)) {
                const newDegree = indegree.get(next) - 1;
                indegree.set(next, newDegree);
                if (newDegree === 0) {
                    queue.push(next);
                }
            }
        }
        return processedCount === constraintIds.size;
    }

    /**
     * Return all constraints that are directly or indirectly affected by a changed variable while choosing the solver
     * for each constraint.
     * @param {Variable} changedVar
     * @returns {Set<string>} constraintIds
     */
    getLinkedConstraints(changedVar) {
        const visitedConstraints = new Set();
        const visitedVars = new Set();
        const queue = [changedVar.id];

        while (queue.length > 0) {
            const varId = queue.shift();
            if (visitedVars.has(varId)) continue;
            visitedVars.add(varId);

            const constraintIds = this.variableToConstraints.get(varId) || new Set();
            for (const cId of constraintIds) {
                if (!visitedConstraints.has(cId)) {
                    visitedConstraints.add(cId);
                    const constraint = this.constraints.get(cId);
                    if (!constraint) continue;

                    if (isDebuggingRMethod) {
                        constraint.setActiveRMethodUsingDebug();
                    } else {
                        constraint.setActiveRMethodUsingMFR(changedVar);
                    }
                    const solver = constraint.getActiveRMethod();
                    for (const outputVar of solver.outputs) {
                        if (!visitedVars.has(outputVar.id)) {
                            queue.push(outputVar.id);
                        }
                    }
                }
            }
        }

        return visitedConstraints;
    }

    /**
     * Build the dependency graph of constraints (DAG).
     * Note: each constraint must have a chosen solver
     * @param {Set<string>} constraints set<constraintId>
     * @returns {{ constraints: Set<string>, edges: Map<string, Set<string>>, indegree: Map<string, number> }}
     */
    buildConstraintGraph(constraints) {
        const edges = new Map();    // constraintId -> set<constraintId>
        const indegree = new Map(); // constraintId -> number

        // build graph of constraint based on variable outputs
        constraints.forEach(id => {
            edges.set(id, new Set());
            indegree.set(id, 0);
        });

        for (const cId of constraints) {
            const c1 = this.constraints.get(cId);

            for (const outputVar of c1.getActiveRMethod().outputs) {
                const dependents = this.variableToConstraints.get(outputVar.id) || new Set();

                for (const c2id of dependents) {
                    if (!constraints.has(c2id) || c2id === cId) continue;
                    edges.get(cId).add(c2id);
                    indegree.set(c2id, indegree.get(c2id) + 1);
                }
            }
        }

        return { constraints, edges, indegree };
    }

    /**
     * Topological ordering of solvers based on dependency direction in the DAG of constraints using Kahn’s Algorithm.
     * @param {Set<String>} constraints ids in the DAG
     * @param {Map<string, Set<string>>} edges adjacency list : constraintId -> set<constraintId>
     * @param {Map<string, number>} indegree number of incoming edges : constraintId -> number
     * @returns {Solver[]} ordered solvers
     */
    topologicalOrder(constraints, edges, indegree) {
        const queue = [...[...constraints].filter(id => indegree.get(id) === 0)];
        const orderedSolvers = [];

        while (queue.length > 0) {
            const cId = queue.shift();
            const constraint = this.constraints.get(cId);
            orderedSolvers.push(constraint.getActiveRMethod());
            constraint.unsetActiveRMethod();

            for (const next of edges.get(cId)) {
                indegree.set(next, indegree.get(next) - 1);
                if (indegree.get(next) === 0) {
                    queue.push(next);
                }
            }
        }

        return orderedSolvers;
    }

    /**
     * Solve for all constraints affected by a changed variable
     * @param {Variable} changedVar
     */
    solve(changedVar) {
        const c = this.getLinkedConstraints(changedVar);
        const graph = this.buildConstraintGraph(c);
        const orderedSolvers = this.topologicalOrder(graph.constraints, graph.edges, graph.indegree);

        if (orderedSolvers.length !== c.size) {
            console.error("Cycle detected! Constraint solving aborted.");
            return;
        }

        for (const solver of orderedSolvers) {
            solver.solve();
        }

        this.updateCanvas();
    }

    /**
     * DEBUG : Check if all linked variable to a constraint has a defined MFR
     * @param {Constraint} constraint
     */
    checkMFR(constraint) {
        const linkedVariableIds = this.constraintToVariable.get(constraint.id)
        for (const linkedVariableId of linkedVariableIds) {
            if (!constraint.MFR.get(linkedVariableId)) {
                return false;
            }
        }
        return true;
    }

    updateCanvas() {
        canvasState.layer.batchDraw();
    }

    getSaveData() {
        return Array.from(this.constraints.values());
    }

    load(constraintsData, stage) {
        for (const constraint of constraintsData) {
            const shapes = constraint.shapeIds.map(id => stage.findOne(`#${id}`));
            this.addConstraint(constraint.type, shapes);
        }
    }
}

const constraintManager = new ConstraintManager(canvasState);
export default constraintManager;