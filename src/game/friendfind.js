/*! Crazy Combos — Copyright (c) Daniel Anderle. All rights reserved. Proprietary, see NOTICE. wm:CC-17-4b9nn */








export const FIND = {
    q: '',
    editing: false,
};


export function findEditing() {
    return !!FIND.editing;
}


export function findDraft() {
    return FIND.q;
}


export function _resetFind() {
    FIND.q = '';
    FIND.editing = false;
}