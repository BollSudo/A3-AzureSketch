import Constraint from "../../../Constraint.js";
import ConstraintType from "../../../Enums/ConstraintType";
import AbstractTwoShapesConstraintStrategy from "../../AbstractTwoShapesConstraintStrategy";

export default class HorizontalCenteringStrategy extends AbstractTwoShapesConstraintStrategy {
    _create(shapeOne, shapeTwo) {
        const type = ConstraintType.CENTERING.constraints.HORIZONTAL_CENTERING;
        const shapeOneId = shapeOne.id();
        const shapeTwoId = shapeTwo.id();

        return new Constraint({
            id: `${shapeOneId}_${type}_${shapeTwoId}`,
            type: type,
            group: null, // TODO review
            priority: 0,
            shapeIds: [shapeOneId, shapeTwoId],
            solvers: []
        });
    }
}
