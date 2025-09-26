import { EmployeeCalculateHelper } from "../DataManager/EmployeeManager";
import GameDataManager from "../DataManager/GameDataManager";
import Secure from "../Framework/Secure/Secure";
import BattleObject from "./Battle/BattleObject";

export default class BattleNetWorkHelper {

    static GuardStringToDatas(str: string) {
        const Team: BattleObjectInfo[] = JSON.parse(Secure.Base64Decode(str));
        return this.infoObjectToData(Team);
    }

    static GuardDataToString(datas: BattleObject[]) {
        return Secure.Base64Encode(JSON.stringify(datas.map(o => o.getInfo())));
    }

    static infoObjectToData(Team: BattleObjectInfo[]) {
        const battleData: BattleObject[] = [];
        Team.forEach(obj => {
            if (obj) {
                battleData.push(new BattleObject(obj));
            }
        })
        battleData.forEach(obj => {
            const tbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(EmployeeCalculateHelper.s_instance.getIdByImg(obj.img));
            obj.name = tbl.Name;
        })
        return battleData;
    }
}

/** BattleNetWorkHelper.infoObjectToData转化成BattleObject */
export class BattleObjectInfo {

    strength = 0;
    wit = 0;
    speed = 0;

    petAttack = 0;
    petLife = 0;

    constructor(
        public quality: number,
        public lv: number,
        public img: string,
        public name: string,
        public star: number,
        public maxLife: number,
        public attack: number,
        public hit: number,
        public agility: number,
        public crit: number,
        public crit_immune: number,
        public crit_damage: number,
        public cirt_resistance: number,
        public damage_enforce: number,
        public defend: number,
        public skills: number[]
    ) { }

    setAttr(strength: number, wit: number, speed: number) {
        this.strength = strength;
        this.wit = wit;
        this.speed = speed;
    }

    setPetAttr(petLife: number, petAttack: number) {
        this.petAttack = petAttack
        this.petLife = petLife
    }
}