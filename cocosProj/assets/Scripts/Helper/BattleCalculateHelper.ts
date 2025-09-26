import GameDef from "../Config/GameDef";
import { EmployeeTbl } from "../tblDataManager/EmployeeTbl";
import { TowerMonsterTbl } from "../tblDataManager/TowerMonsterTbl";
import BattleObject from "./Battle/BattleObject";
import { BattleObjectInfo } from "./BattleNetWorkHelper";

export default class BattleCalculateHelper {

    private static getBp(obj: BattleObject) {
        const list: number[] = [];
        const p = obj.getBattlePropertyMap()
        list.push(p.mhp * GameDef.battlePoint.life);
        list.push(p.atk * GameDef.battlePoint.attack);
        list.push((p.hit - 10000) * GameDef.battlePoint.hit);
        list.push(p.dod * GameDef.battlePoint.agility);
        list.push(p.crt * GameDef.battlePoint.crit);
        list.push((p.cdm - 15000) * GameDef.battlePoint.crit_damage);
        list.push(p.cim * GameDef.battlePoint.crit_immune);
        list.push(p.crg * GameDef.battlePoint.crit_Resistance);
        list.push(p.dmg * GameDef.battlePoint.damage_enforce);
        list.push(p.def * GameDef.battlePoint.defend);
        // console.log(LanguageTool.setLabelString(obj.name, "zh_CN"));
        // console.log(list);
        return Math.round(list.reduce((t, c) => t + c));
    }

    static getBattlePoint(oriObj: BattleObject) {
        const obj = oriObj.getCopy();
        obj.simpleSettleMent();
        return this.getBp(obj);
    }

    static getBattlePointReduceHit(oriObj: BattleObject) {
        const info = oriObj.getInfo()
        info.hit -= 10000
        const obj = new BattleObject(info)
        obj.simpleSettleMent();
        return this.getBp(obj);
    }

    static getBattleObjByMTbl(tbl: BaseMonsterTbl) {
        const info = new BattleObjectInfo(tbl.Quality, 1, tbl.Img, tbl.Name, 0, tbl.Negotiation, tbl.Attack, tbl.Hit, tbl.Agility, tbl.Crit, tbl.crit_immune, tbl.crit_damage, tbl.cirt_resistance, tbl.damage_enforce, tbl.Defend, tbl.skills[0] > 0 ? tbl.skills.map(s => s) : []);
        const obj = new BattleObject(info);
        return obj;
    }

    // 世界Boss
    static getBattleObjByMTblAndLife(tbl: BaseMonsterTbl, life: number) {
        const info = new BattleObjectInfo(tbl.Quality, 1, tbl.Img, tbl.Name, 0, life, tbl.Attack, tbl.Hit, tbl.Agility, tbl.Crit, tbl.crit_immune, tbl.crit_damage, tbl.cirt_resistance, tbl.damage_enforce, tbl.Defend, tbl.skills[0] > 0 ? tbl.skills.map(s => s) : []);
        const obj = new BattleObject(info);
        return obj;
    }

    static getBattlePointByMTbl(tbl: BaseMonsterTbl) {
        return this.getBattlePoint(this.getBattleObjByMTbl(tbl));
    }

    static getBattleObjectByLife(tbl: EmployeeTbl, life: number) {
        const info = new BattleObjectInfo(tbl.Quality, 1, tbl.Img, tbl.Name, 0, life, Math.round(life * GameDef.EmployeeConst.monsterDefautAttack), 10000, 0, 0, 0, 15000, 0, 0, 0, []);
        return new BattleObject(info);
    }
    static getBattleObjectByTowerMonsterTbl(tbl: TowerMonsterTbl) {
        const info = new BattleObjectInfo(tbl.Quality, 1, tbl.Img, tbl.Name, 0, tbl.Negotiation, tbl.Attack, tbl.Hit, tbl.Agility, tbl.Crit, tbl.crit_immune, tbl.crit_damage, tbl.cirt_resistance, tbl.damage_enforce, tbl.Defend, tbl.skills[0] > 0 ? tbl.skills.map(s => s) : []);
        return new BattleObject(info);
    }
}

export type BaseMonsterTbl = {
    Name: string;
    Img: string;
    Negotiation: number;
    Quality: number;
    Hit: number;
    Agility: number;
    Crit: number;
    Defend: number;
    Attack: number;
    crit_immune: number;
    crit_damage: number;
    cirt_resistance: number;
    damage_enforce: number;
    skills: number[];
}
