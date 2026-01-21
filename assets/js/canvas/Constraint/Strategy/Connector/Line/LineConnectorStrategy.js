import AbstractConstraintStrategy from "../../AbstractConstraintStrategy.js";
import Constraint from "../../../Constraint";
import ConstraintType from "../../../Enums/ConstraintType";
import ConstraintGroup from "../../../Enums/ConstraintGroup";
import TriggerType from "../../../Enums/TriggerType";
import BinderRectRect from "./Binder/BinderRectRect";
import BinderRectElli from "./Binder/BinderRectElli";
import BinderElliElli from "./Binder/BinderElliElli";
import constraintManager from "../../../ConstraintManager";
import ConstraintFactory from "../../../Factory/ConstraintFactory";


export default class LineConnectorStrategy extends AbstractConstraintStrategy {

    static bindingStrategies = {
        'Rect-Rect': BinderRectRect,
        'Rect-Ellipse': BinderRectElli,
        'Ellipse-Rect': BinderRectElli,
        'Ellipse-Ellipse': BinderElliElli,
    }
    create(shapes) {
        const [shapeOne, shapeTwo, line] = shapes;
        const type = ConstraintType.CONNECTOR.constraints.LINE_CONNECTOR;
        const triggers = [TriggerType.DRAG_MOVE, TriggerType.TRANSFORM_END];

        const cleaner = (stage) => {
            const lineNode = stage.findOne(`#${line.id()}`);
            constraintManager.removeRelatedVariable(lineNode);
            for (const trigger of triggers) {
                lineNode.off(trigger);
            }
            lineNode.destroy();
            stage.batchDraw();
        };

        return new Constraint({
            id: `${shapeOne.id()}_${type}_${shapeTwo.id()}`,
            type,
            group: ConstraintGroup.CONNECTOR,
            priority: 0,
            shapeIds: [shapeOne.id(), shapeTwo.id(), line.id()],
            solvers: [],
            triggers: triggers,
            cleanerFn: cleaner
        });
    }

    validate(shapes) {
        const [shapeOne, shapeTwo, line] = shapes;
        return shapeOne !== shapeTwo && line instanceof Konva.Line;
    }

    bind(constraint, shapes) {
        const [shapeOne, shapeTwo, line] = shapes;
        const shapeOneType = ConstraintFactory.getShapeType(shapeOne);
        const shapeTwoType = ConstraintFactory.getShapeType(shapeTwo);
        const bindingStrategyClass = LineConnectorStrategy.bindingStrategies[`${shapeOneType}-${shapeTwoType}`];
        if (!bindingStrategyClass) {
            throw new Error(`No binding strategy found for ${shapeOneType}-${shapeTwoType}`);
        }
        const bindingStartegy = new bindingStrategyClass();
        bindingStartegy.bind(constraint, shapes);
    }
}
