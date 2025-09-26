export const getDateStr = () => {
    const date = new Date()
    const Y = date.getFullYear()
    const M = date.getMonth()
    const D = date.getDate()
    const h = date.getHours()
    const m = date.getMinutes()
    const s = date.getSeconds()
    const ms = date.getTime() % 1000
    return `${Y}-${padZero(M + 1, 2)}-${padZero(D, 2)} ${padZero(h, 2)}:${padZero(m, 2)}:${padZero(s, 2)}.${padZero(ms, 3)}`
}

const padZero = (num: number, digit: number) => {
    const s = num.toString()
    const needPad = digit - s.length
    if (needPad > 0) {
        return "0".repeat(needPad) + s
    } else {
        return s
    }
}