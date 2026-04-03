import AbstractDebugTemplate from "./AbstractDebugTemplate";

export default class ConstraintItemTemplate extends AbstractDebugTemplate {
    build(constraint) {
        const options = constraint.solvers.map((solver, index) => {
            const isSelected = index === constraint.activeSolverIndex ? 'selected' : '';
            const inputs = solver.inputs
                .map(v => {
                    const [a, b] = v.id.split(':');
                    return `${a.slice(0, 4)}:${b}`;
                })
                .join(', ');
            const outputs = solver.outputs
                .map(v => {
                    const [a, b] = v.id.split(':');
                    return `${a.slice(0, 4)}:${b}`;
            })

            const name = `${solver.name} : (${inputs}) in → (${outputs}) out`;
            return `<option value="${index}" ${isSelected}>${name}</option>`;
        }).join('');

        const [a, b, c] = constraint.id.split('_');
        const simpleId = `${a.slice(0, 4)}_${c.slice(0, 4)}`;
        const shapeIdsJson = JSON.stringify(constraint.shapeIds);

        return `
            <div class="cd-item" data-shape-ids='${shapeIdsJson}'>
                <div class="cd-header">
                    <span>${constraint.type}</span>
                    <span class="cd-id">#${simpleId}</span>
                </div>
                <div>
                    <label class="cd-label">Select r-method:</label>
                    <select class="cd-select" data-constraint-id="${constraint.id}">
                        ${options}
                    </select>
                </div>
            </div>
        `;
    }
}