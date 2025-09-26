import GameDef from "../Config/GameDef";
import BattleBuff from "../Helper/Battle/BattleBuff";
import BattleObject, { BattleProperty } from "../Helper/Battle/BattleObject";

export default class Logger {

    private static enableLog = GameDef.isBrowserTest;

    public static inform(tag: string, data: any) {
        if (!this.enableLog) return;
        console.log(this.getTime() + ": " + tag + ": ", data);
    }

    public static error(tag: string, data: any) {
        if (!this.enableLog) return;
        console.error(this.getTime() + ": " + tag + ": ", data);
    }

    private static getTime() {
        let date = new Date();//时间戳为10位需*1000，时间戳为13位的话不需乘1000
        const h = (date.getHours() < 10 ? '0' + (date.getHours()) : date.getHours()).toString();
        const m = (date.getMinutes() < 10 ? '0' + (date.getMinutes()) : date.getMinutes()).toString();
        const s = (date.getSeconds() < 10 ? '0' + (date.getSeconds()) : date.getSeconds()).toString();
        const milleSec = date.getTime() % 1000;
        let milleStr = milleSec.toString();
        if (milleSec.toString().length === 1) {
            milleStr = "00" + milleStr;
        } else if (milleSec.toString().length === 2) {
            milleStr = "0" + milleStr;
        }
        return `${h}:${m}:${s}.${milleStr}`;
    }

    static MapToString(map: Map<any, any>) {
        let str = "";
        map.forEach((v, k) => {
            str += `${k}=>${v},`
        })
        return str;
    }

    static BattlePropertyMapToString(map: Map<BattleProperty, number>) {
        const pStr = {
            1000: "生命",
            1001: "攻击",
            1002: "生命上限",
            1003: "命中",
            1004: "闪避",
            1005: "暴击率",
            1006: "暴击免疫",
            1007: "暴击伤害提升",
            1008: "暴击伤害减少",
            1009: "增伤",
            1010: "减伤",
            1101: "力量",
            1102: "智力",
            1103: "速度",
        }
        let str = "";
        map.forEach((v, k) => {
            str += `${pStr[k]}=>${v},`
        })
        return str;
    }

    static BattleBuffLog(obj: BattleObject, buff: BattleBuff) {
        const pStr = {
            1000: "生命",
            1001: "攻击",
            1002: "生命上限",
            1003: "命中",
            1004: "闪避",
            1005: "暴击率",
            1006: "暴击免疫",
            1007: "暴击伤害提升",
            1008: "暴击伤害减少",
            1009: "增伤",
            1010: "减伤",
            1101: "力量",
            1102: "智力",
            1103: "速度",
        }
        return `${obj.name}被施加了${pStr[buff.buffType]}${(buff.buffValue / 100)}%`;
    }

}