import AbstractConstraintStrategy from "../../AbstractConstraintStrategy.js";
import Constraint from "../../../Constraint";
import ConstraintType from "../../../Enums/ConstraintType";
import ConstraintGroup from "../../../Enums/ConstraintGroup";
import TriggerType from "../../../Enums/TriggerType";
import BinderRectRect from "./Binder/BinderRectRect";
import BinderRectElli from "./Binder/BinderRectElli";
import BinderElliElli from "./Binder/BinderElliElli";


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

        const cleaner = (stage) => {
            stage.findOne(`#${line.id()}`).destroy();
            stage.batchDraw();
        };

        return new Constraint({
            id: `${shapeOne.id()}_${type}_${shapeTwo.id()}`,
            type,
            group: ConstraintGroup.CONNECTOR,
            priority: 0,
            shapeIds: [shapeOne.id(), shapeTwo.id(), line.id()],
            solvers: [],
            triggers: [TriggerType.DRAG_MOVE, TriggerType.TRANSFORM_END],
            cleanerFn: cleaner
        });
    }

    validate(shapes) {
        const [shapeOne, shapeTwo, line] = shapes;
        return shapeOne !== shapeTwo && line instanceof Konva.Line;
    }

    bind(constraint, shapes) {
        const [shapeOne, shapeTwo, line] = shapes;
        const shapeOneType = shapeOne.getClassName();
        const shapeTwoType = shapeTwo.getClassName();
        const bindingStrategyClass = LineConnectorStrategy.bindingStrategies[`${shapeOneType}-${shapeTwoType}`];
        if (!bindingStrategyClass) {
            throw new Error(`No binding strategy found for ${shapeOneType}-${shapeTwoType}`);
        }
        const bindingStartegy = new bindingStrategyClass();
        bindingStartegy.bind(constraint, shapes);
    }
}
