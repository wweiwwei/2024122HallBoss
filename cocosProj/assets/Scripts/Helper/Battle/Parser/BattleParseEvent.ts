import { BattleEvent } from "../BattleEventBus"

const parse: (str: string[]) => { target: string; key: string; }[] = (str: string[]) => {
    const res: { target: string; key: string; }[] = []
    if (str.length === 0) throw new Error(`战斗技能，触发事件解析错误，事件为空`)
    if (str.length === 1) {
        res.push({ target: "self", key: str[0] })
    } else {
        for (let i = 0; i < str.length; i += 2) {
            res.push({ target: str[i], key: str[i + 1] })
        }
    }
    res.forEach(e => {
        if (["self", "enemy", "target", "launcher"].indexOf(e.target) === -1) throw new Error(`战斗技能，触发事件类型解析错误，${str}`)
        if (!BattleEvent[e.key]) throw new Error(`战斗技能，触发事件类型解析错误，${str}`)
    })
    return res
}

export default { parse }


