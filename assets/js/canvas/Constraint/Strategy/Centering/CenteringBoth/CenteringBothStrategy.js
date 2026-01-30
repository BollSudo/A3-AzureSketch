import ConstraintType from "../../../Enums/ConstraintType";
import constraintManager from "../../../ConstraintManager";

export default class CenteringBothStrategy {
    create(shapes) {
        const [a, b] = shapes;

        const HConstraint = constraintManager.addConstraint(
            ConstraintType.CENTERING.constraints.HORIZONTAL_CENTERING,
            [a, b]
        );

        const VConstraint = constraintManager.addConstraint(
            ConstraintType.CENTERING.constraints.VERTICAL_CENTERING,
            [a, b]
        );

        return [HConstraint, VConstraint];
    }

    validate(shapes) {
        return shapes.length === 2;
    }
}
