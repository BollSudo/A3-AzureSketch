import ConstraintFactory from "./Factory/ConstraintFactory";
import Variable from "./Variable";
import canvasState from "../Canvas/CanvasState";
import {isDebuggingRMethod} from "./debug/ConstraintDebugPanel";
import {MessageFlashTypes, showClientFlashMessage} from "../../flash";
import TriggerType from "./Enums/TriggerType";

class ConstraintManager {
    constructor(canvasState) {
        this.constraintFactory = new ConstraintFactory();
        this.canvasState = canvasState;

        this.variables = new Map();                 // varId -> Variable
        this.constraints = new Map();               // constraintId -> ConstraintObject
        this.variableToConstraints = new Map();     // varId -> Set<constraintId>
        this.constraintToVariable = new Map();      // constraintId -> Set<varId>

        // globally defined triggers to initiate constraint solving system
        this.triggers = [TriggerType.DRAG_END, TriggerType.TRANSFORM_END]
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
     * Checks for group incompatibility
     * @param {string} type
     * @param {Array<Konva.Group | Konva.Shape>} shapes
     * @return {Constraint|null}
     */
    addConstraint(type, shapes) {
        const constraint = this.constraintFactory.createConstraint(type, shapes);
        if (!this.checkConstraintGroup(constraint)) {
            showClientFlashMessage("Conflit de contraintes detecté. Ajout de la contrainte '" + type + "' annulé.", MessageFlashTypes.DANGER)
            return null;
        }

        this.constraintFactory.bindConstraint(constraint, shapes);
        // TODO update when done defining all MFR
        if (!this.checkMFR(constraint)) {
            console.warn("DEBUG : Must define all MFR for this constraint")
        }

        return constraint;
    }

    /**
     * Binds node property to a variable (creates a new variable if needed)
     * @param {Konva.Group | Konva.Shape} shape
     * @param {string} prop property name in Konva API
     * @returns {Variable|any}
     */
    bindProperty(shape, prop) {
        const varId = `${shape.id()}:${prop}`;
        if (this.variables.has(varId)) {
            return this.variables.get(varId);
        }

        const variable = this.ensureVariable(varId, shape.getAttr(prop), shape);

        // Binding Shape to Variable
        for (const trigger of this.triggers) {
            shape.on(trigger, () => {
                const allShapeVars = this.getAllVariables(shape);
                for (const v of allShapeVars) {
                    const propName = v.id.split(':')[1];
                    v.setValue(shape.getAttr(propName));
                }
                this.solve(variable);
            });
        }

        shape.on("constraint-apply", (e) => {
            try {
                this.solve(variable);
            } catch (error) {
                showClientFlashMessage("Cycle detecté. Ajout de la contrainte '" + e.constraintType + "' annulé.", MessageFlashTypes.DANGER)
                this.removeConstraintAndConnections(e.constraintId)
            }
        });

        // Binding Variable to Shape
        variable.onChange = (newVal) => {
            shape.setAttr(prop, newVal);
        };

        return variable;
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
     * @returns {boolean} true if a cycle is detected, false otherwise
     */
    hasCycle() {
        const activeConstraints = new Set();
        for (const [cId, constraint] of this.constraints) {
            if (constraint.getActiveRMethod()) {
                activeConstraints.add(cId);
            }
        }
        if (activeConstraints.size <= 1) return false;
        const { constraints, edges, indegree } = this.buildConstraintGraph(activeConstraints);

        // We can't use topologicalOrder because we don't want side effect
        const queue = [...[...constraints].filter(id => indegree.get(id) === 0)];
        let count = 0;
        while (queue.length > 0) {
            const cId = queue.shift();
            count++;
            for (const next of edges.get(cId)) {
                indegree.set(next, indegree.get(next) - 1);
                if (indegree.get(next) === 0) queue.push(next);
            }
        }
        return count !== constraints.size;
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
        const queue = [changedVar];

        while (queue.length > 0) {
            const currentVar = queue.shift();
            if (visitedVars.has(currentVar.id)) continue;
            visitedVars.add(currentVar.id);

            const constraintIds = this.variableToConstraints.get(currentVar.id) || new Set();
            for (const cId of constraintIds) {
                if (!visitedConstraints.has(cId)) {
                    visitedConstraints.add(cId);
                    const constraint = this.constraints.get(cId);
                    if (!constraint) continue;

                    if (isDebuggingRMethod) {
                        constraint.setActiveRMethodUsingDebug();
                    } else {
                        constraint.setActiveRMethodUsingMFR(currentVar);
                    }

                    const solver = constraint.getActiveRMethod();
                    for (const outputVar of solver.outputs) {
                        if (!visitedVars.has(outputVar.id)) {
                            queue.push(outputVar);
                        }
                    }
                }
            }
        }

        return visitedConstraints;
    }

    /**
     * Enforces the constraint satisfaction algorithm by selecting valid r-methods
     * for all linked constraints while respecting MFR rules and avoiding conflicts.
     *
     * Adapted from pseudo-code:
     * function Enforce (minit: a method, in-out G: method graph, L: set of rules): boolean
     *
     * Error conditions checked:
     * 1. No-method: No r-method available for a constraint
     * 2. Variable conflict: Two r-methods cannot produce the same output variable
     * 3. Contradictory rules: Two different r-methods cannot satisfy the same constraint
     * 4. Cycle: The selected r-methods must not form a cycle
     *
     * @param {Variable} changedVar The variable that triggered the constraint solving
     * @returns {Map<string, Solver>} Map of constraintId -> selected Solver, or null if enforce fails
     */
    enforce(changedVar) {
        const initialConstraintIds = this.variableToConstraints.get(changedVar.id) || new Set();
        let minit = null;
        let initialCId = null;

        for (const cId of initialConstraintIds) {
            const c = this.constraints.get(cId);
            if (c) {
                minit = c.MFR.get(changedVar.id);
                if (minit) {
                    initialCId = cId;
                    break;
                }
            }
        }

        if (!minit) return new Map();

        const M = [minit];
        const Mnew = new Map();

        const solverToConstraintId = new Map();
        this.constraints.forEach((c, id) => {
            c.solvers.forEach(s => solverToConstraintId.set(s, id));
        });

        while (M.length > 0) {
            const m = M.shift();
            const cId = solverToConstraintId.get(m);

            if (!cId) return null;

            if (!m ||
                this.hasVariableConflict(m, Mnew) ||
                this.hasContradictoryRule(cId, m, Mnew)) return null;

            if (!Mnew.has(cId)) {
                Mnew.set(cId, m);

                for (const vi of m.outputs) {
                    const connectedCIds = this.variableToConstraints.get(vi.id) || new Set();

                    for (const ciId of connectedCIds) {
                        if (ciId === cId) continue;

                        const ci = this.constraints.get(ciId);
                        if (!ci) continue;

                        const mi = ci.MFR.get(vi.id);
                        if (!mi) return null;

                        M.push(mi);
                    }
                }
            }
        }

        return this.hasCycle(Mnew) ? null : Mnew;
    }

    /**
     * Checks if there is a no-method error.
     * @param {string} constraintId
     * @param {Variable} inputVar
     * @returns {boolean} true if no method available, false otherwise
     */
    hasNoMethod(constraintId, inputVar) {
        const constraint = this.constraints.get(constraintId);
        if (!constraint) return true;

        const mfr = constraint.MFR.get(inputVar.id);
        return !mfr;
    }

    /**
     * Checks if there is a variable conflict between a solver and existing selections
     * Error condition 2: Variable conflict
     * Two r-methods cannot produce the same output variable
     * @param {Solver} solver
     * @param {Map<string, Solver>} mnew Map of existing selections
     * @returns {boolean} true if conflict detected, false otherwise
     */
    hasVariableConflict(solver, mnew) {
        if (!solver || !solver.outputs) return false;

        const solverOutputVarIds = new Set(solver.outputs.map(v => v.id));

        for (const [, existingSolver] of mnew) {
            if (!existingSolver || !existingSolver.outputs) continue;

            for (const outputVar of existingSolver.outputs) {
                if (solverOutputVarIds.has(outputVar.id)) {
                    return true;
                }
            }
        }
        return false;
    }

    /**
     * Checks if there is a contradictory rule
     * Error condition 3: Contradictory rules
     * Two different r-methods cannot satisfy the same constraint
     * @param {string} constraintId
     * @param {Solver} solver
     * @param {Map<string, Solver>} mnew Map of existing selections
     * @returns {boolean} true if contradiction detected, false otherwise
     */
    hasContradictoryRule(constraintId, solver, mnew) {
        if (!mnew.has(constraintId)) return false;

        const existingSolver = mnew.get(constraintId);
        return existingSolver !== solver;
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
                    if (!edges.get(cId).has(c2id)) {
                        edges.get(cId).add(c2id);
                        indegree.set(c2id, indegree.get(c2id) + 1);
                    }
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
            throw new Error("Cycle detected! Constraint solving aborted.");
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