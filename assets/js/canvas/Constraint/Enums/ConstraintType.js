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
    DIMENSION: {
        name: 'Dimension',
        constraints: {
            EQUAL_WIDTH: 'equal_width',
            EQUAL_HEIGHT: 'equal_height',
        }
    },
}

export default ConstraintType;