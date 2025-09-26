import BattleObject from "./Battle/BattleObject";

export class BattleCalculateTool {

    // 战斗力计算系数
    private static battlePoint = {
        life: 1, // 生命系数，公式：生命*系数
        attack: 7, //攻击系数，公式：攻击*系数
        hit: 10, //命中系数，公式：（命中万分比-10000）*系数
        agility: 10, //闪避系数，公式：命中万分比*系数
        crit: 10, //暴击系数，公式：暴击万分比*系数
        crit_immune: 10, //暴击抗性，公式：暴击抗性万分比*系数
        crit_damage: 10, //暴击伤害，公式：(暴击伤害万分比-15000)*系数
        crit_Resistance: 10, //暴击伤害减少，公式：暴击伤害减少万分比*系数
        damage_enforce: 10, //增伤系数：增伤万分比*系数
        defend: 10, //减伤系数，公式：减伤万分比*系数
    }


    private static getBp(obj: BattleObject) {
        const list: number[] = [];
        list.push(obj.getProperty("mhp") * this.battlePoint.life);
        list.push(obj.getProperty("atk") * this.battlePoint.attack);
        list.push((obj.getProperty("hit") - 10000) * this.battlePoint.hit);
        list.push(obj.getProperty("dod") * this.battlePoint.agility);
        list.push(obj.getProperty("crt") * this.battlePoint.crit);
        list.push((obj.getProperty("cdm") - 15000) * this.battlePoint.crit_damage);
        list.push(obj.getProperty("cim") * this.battlePoint.crit_immune);
        list.push(obj.getProperty("crg") * this.battlePoint.crit_Resistance);
        list.push(obj.getProperty("dmg") * this.battlePoint.damage_enforce);
        list.push(obj.getProperty("def") * this.battlePoint.defend);
        // console.log(obj.name);
        // console.log(list);
        return Math.round(list.reduce((t, c) => t + c));
    }

    static getBattlePoint(oriObj: BattleObject) {
        const obj = oriObj.getCopy();
        obj.simpleSettleMent();
        return this.getBp(obj);
    }

    static getBpByList(list: BattleObject[]) {
        const bp = list.map(o => this.getBattlePoint(o))
        let res = 0
        bp.forEach(b => res += b)
        return res
    }

}
