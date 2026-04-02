/**
 * Class representing a constraint
 */
class Constraint {

    /**
     * @param {string} id
     * @param {string} type from ConstraintType
     * @param {string} group from ConstraintGroup
     * @param {string[]} shapeIds shapes connected to the constraint
     * @param {Solver[]} solvers array of Solver (R-methods)
     * @param {string[]} triggers array of Konva trigger events name from TriggerType to listen to
     * @param {int} priority priority of the constraint
     * @param {boolean} isVolatile true if the constraint is volatile
     * @param {function} cleanerFn cleaner function to remove linked shapes from the canvas if needed (needs current stage as parameter)
     */
    constructor({ id, type, group, shapeIds, solvers, triggers, priority = 0, isVolatile = false, cleanerFn = null }) {
        this.id = id;
        this.type = type;
        this.group = group;
        this.priority = priority;
        this.shapeIds = shapeIds;
        this.solvers = solvers; // r-methodes
        this.triggers = triggers // evenements déclencheurs
        this.isVolatile = isVolatile;

        this.activeSolverIndex = 0; // DEBUG
        this.constants = new Map(); // constants used for the constraint if needed

        this.MFR = new Map(); // method firing rules
        this.activeRMethod = null;
        this.cleanerFn = cleanerFn;
    }

    /**
     * DEBUG : Set the active solver by index
     * @param {number} index
     */
    setActiveSolver(index) {
        if (index >= 0 && index < this.solvers.length) {
            this.activeSolverIndex = index;
        }
    }

    /**
     * DEBUG : Chooses a solver function from available solvers using activeSolverIndex for debugging
     */
    setActiveRMethodUsingDebug() {
        const solver = this.solvers[this.activeSolverIndex];
        if (!solver) {
            console.error(`No solver found at index ${this.activeSolverIndex} for constraint ${this.id}`);
            return;
        }
        this.activeRMethod = solver;
    }

    /**
     * Using the MFR map, chooses the appropriate r-method given a changed variable (user action)
     * Prereqs : all MFR for all linked variables should be correctly defined
     * @param {Variable} variable changed variable (user triggered)
     */
    setActiveRMethodUsingMFR(variable) {
        this.activeRMethod = this.MFR.get(variable.id);
    }

    /**
     * @returns {Solver | null}
     */
    getActiveRMethod() {
        return this.activeRMethod;
    }

    unsetActiveRMethod() {
        this.activeRMethod = null;
    }

    /**
     * Add a MFR in the MFR map (all keys must be unique)
     * @param {Variable} variable changed variable (user triggered)
     * @param {Solver} rMethod called when the variable is changed (by the user)
     */
    addMFR(variable, rMethod) {
        if (this.MFR.get(variable.id)) {
            console.error("MFR already exists for this variable");
            return;
        }
        this.MFR.set(variable.id, rMethod);
    }

    toJSON() {
        return {
            type: this.type,
            shapeIds: this.shapeIds,
            _type: "ConstraintData"
        };
    }
}

export default Constraint;