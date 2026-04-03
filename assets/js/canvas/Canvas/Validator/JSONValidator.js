import ValidatorInterface from "./ValidatorInterface";

class JSONValidator extends ValidatorInterface {
    validate(canvasData) {
        return canvasData.stage && canvasData.stage.className === 'Stage' && canvasData.constraints;
    }
}

export default JSONValidator;