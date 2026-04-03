export default class AbstractDebugTemplate {
    constructor() {
        this.name = 'Debug';
        this.description = 'This is a debug template';
    }

    build(...args) {
        return `<div class="debug-template">${this.description}</div>`;
    }
}