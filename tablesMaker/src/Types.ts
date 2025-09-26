export type TableData = {
    name: string,
    fields: string[],
    types: string[],
    notes: string[],
    datas: string[][],
    constraintFuncs?: Function[][];
}

export type ValidTypes = "int" | "int[]" | "string" | "string[]";

export type CodeResult = {
    name: string,
    code: string,
}