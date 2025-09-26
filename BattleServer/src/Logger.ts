import { getDateStr } from "./DateUtil"

export const log = (str: string) => {
    console.log(`${getDateStr()} ` + str)
}