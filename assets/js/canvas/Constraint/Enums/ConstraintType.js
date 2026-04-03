const ConstraintType = {
    ALIGNMENT: {
        name: 'Alignement',
        constraints: {
            ALIGN_X_LEFT: 'align-x-left',
            ALIGN_Y_TOP: 'align-y-top',
            ALIGN_X_RIGHT: 'align-x-right',
            ALIGN_Y_BOTTOM: 'align-y-bottom',
        }
    },
    CENTERING: {
        name: 'Centrage',
        constraints: {
            HORIZONTAL_CENTERING: 'horizontal-centering',
            VERTICAL_CENTERING: 'vertical-centering',
            CENTERING_BOTH: 'centering-both'
        }
    },
     DIMENSION: {
         name: 'Dimension',
         constraints: {
             EQUAL_WIDTH: 'equal_width',
             EQUAL_HEIGHT: 'equal_height',
             EQUAL_SIZE: 'equal_size',
             BOX_FIT: 'box-fit'
         }
     },
    DISTANCE: {
        name: 'Distance',
        constraints: {
            DISTANCE: 'distance',
        }
    },
    CONNECTOR: {
        name: 'Connecteur',
        constraints: {
            LINE_CONNECTOR: 'line-connector',
        }
    },
}

/**
 * Registry for constraintType that is formed of other elementary constraints
 */
export const CompositeConstraintType = {
    [ConstraintType.CENTERING.constraints.CENTERING_BOTH] : [
        ConstraintType.CENTERING.constraints.HORIZONTAL_CENTERING,
        ConstraintType.CENTERING.constraints.VERTICAL_CENTERING
    ],
    [ConstraintType.DIMENSION.constraints.EQUAL_SIZE] : [
        ConstraintType.DIMENSION.constraints.EQUAL_WIDTH,
        ConstraintType.DIMENSION.constraints.EQUAL_HEIGHT
    ],
    [ConstraintType.DIMENSION.constraints.BOX_FIT] : [
        ConstraintType.CENTERING.constraints.HORIZONTAL_CENTERING,
        ConstraintType.CENTERING.constraints.VERTICAL_CENTERING,
        ConstraintType.DIMENSION.constraints.EQUAL_WIDTH,
        ConstraintType.DIMENSION.constraints.EQUAL_HEIGHT
    ]
}

export default ConstraintType;