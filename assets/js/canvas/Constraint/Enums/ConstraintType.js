const ConstraintType = {
    ALIGNMENT: {
        name: 'Alignement',
        constraints: {
            ALIGN_X_LEFT: 'align-x-left',
            ALIGN_Y_TOP: 'align-y-top',
        }
    },
    CENTERING: {
        name: 'Centering',
        constraints: {
            HORIZONTAL_CENTERING: 'horizontal-centering',
            VERTICAL_CENTERING: 'vertical-centering',
        }
    },
    DIMENSION: {
        name: 'Dimension',
        constraints: {
            EQUAL_WIDTH: 'equal_width',
            EQUAL_HEIGHT: 'equal_height',
        }
    },
}

export default ConstraintType;