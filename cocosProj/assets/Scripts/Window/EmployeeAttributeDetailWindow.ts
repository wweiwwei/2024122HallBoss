import { EmployeeExp } from "../../Scripts/DataManager/EmployeeManager";
import { EmployeeEntity } from "../../Scripts/Entity/EmployeeEntity";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import { BuffType } from "../../Scripts/Helper/BuffHelper";
import EmployeePropertyBuffHelper from "../../Scripts/Helper/EmployeePropertyBuffHelper";
import { RaceEmployeeExp } from "../../Scripts/Race/Data/RaceEmployeeManager";

const { ccclass, property, menu } = cc._decorator;

@ccclass
export default class EmployeeAttributeDetailWindow extends BaseWindow {

    private expData: EmployeeExp | RaceEmployeeExp | EmployeeEntity;

    @property([cc.Label])
    battleAttrLabels: cc.Label[] = [];

    @property([cc.Label])
    buffAttrsLabels: cc.Label[] = [];

    @property([cc.Label])
    workBuffLabels: cc.Label[] = [];

    @property([cc.Color])
    buffLabelColor: cc.Color[] = [];

    onShown(args?: any[]) {
        this.expData = args[0];
        this.setWorkBuff();
        this.setBattleBuff();
    }

    setBattleBuff() {
        const battleObj = this.expData.getBattleObject();
        const property = battleObj.getPropertyMap()
        this.battleAttrLabels[BattleAttrType.life].string = property.mhp.toString();
        this.battleAttrLabels[BattleAttrType.attack].string = property.atk.toString();
        this.battleAttrLabels[BattleAttrType.hit].string = property.hit / 100 + "%";
        this.battleAttrLabels[BattleAttrType.agility].string = property.dod / 100 + "%";
        this.battleAttrLabels[BattleAttrType.crit].string = property.crt / 100 + "%";
        this.battleAttrLabels[BattleAttrType.crit_immune].string = property.cim / 100 + "%";
        this.battleAttrLabels[BattleAttrType.crit_damage].string = property.cdm / 100 + "%";
        this.battleAttrLabels[BattleAttrType.crit_Resistance].string = property.crg / 100 + "%";
        this.battleAttrLabels[BattleAttrType.damage_enforce].string = property.dmg / 100 + "%";
        this.battleAttrLabels[BattleAttrType.defend].string = property.def / 100 + "%";

        const getBuffString = (value: number, percent = true): string => {
            if (value > 0.1) {
                if (percent) {
                    return "+" + value / 100 + "%";
                } else {
                    return "+" + value;
                }
            } else if (value < -0.1) {
                if (percent) {
                    return value / 100 + "%";
                } else {
                    return value.toString();
                }
            } else {
                return "";
            }
        }

        const getBuffColor = (value: number) => {
            if (value > 0) return this.buffLabelColor[0];
            return this.buffLabelColor[1];
        }

        const addMap = battleObj.getGreenWord();
        console.log(addMap)

        this.buffAttrsLabels[BattleAttrType.life].string = getBuffString(addMap.mhp, false);
        this.buffAttrsLabels[BattleAttrType.attack].string = getBuffString(addMap.atk, false);
        this.buffAttrsLabels[BattleAttrType.hit].string = getBuffString(addMap.hit);
        this.buffAttrsLabels[BattleAttrType.agility].string = getBuffString(addMap.dod);
        this.buffAttrsLabels[BattleAttrType.crit].string = getBuffString(addMap.crt);
        this.buffAttrsLabels[BattleAttrType.crit_immune].string = getBuffString(addMap.cim);
        this.buffAttrsLabels[BattleAttrType.crit_damage].string = getBuffString(addMap.cdm);
        this.buffAttrsLabels[BattleAttrType.crit_Resistance].string = getBuffString(addMap.crg);
        this.buffAttrsLabels[BattleAttrType.damage_enforce].string = getBuffString(addMap.dmg);
        this.buffAttrsLabels[BattleAttrType.defend].string = getBuffString(addMap.def);

        this.buffAttrsLabels[BattleAttrType.life].node.color = getBuffColor(addMap.mhp);
        this.buffAttrsLabels[BattleAttrType.attack].node.color = getBuffColor(addMap.atk);
        this.buffAttrsLabels[BattleAttrType.hit].node.color = getBuffColor(addMap.hit);
        this.buffAttrsLabels[BattleAttrType.agility].node.color = getBuffColor(addMap.dod);
        this.buffAttrsLabels[BattleAttrType.crit].node.color = getBuffColor(addMap.crt);
        this.buffAttrsLabels[BattleAttrType.crit_immune].node.color = getBuffColor(addMap.cim);
        this.buffAttrsLabels[BattleAttrType.crit_damage].node.color = getBuffColor(addMap.cdm);
        this.buffAttrsLabels[BattleAttrType.crit_Resistance].node.color = getBuffColor(addMap.crg);
        this.buffAttrsLabels[BattleAttrType.damage_enforce].node.color = getBuffColor(addMap.dmg);
        this.buffAttrsLabels[BattleAttrType.defend].node.color = getBuffColor(addMap.def);
    }

    setWorkBuff() {
        const produceCapacityBuff = Math.floor(EmployeePropertyBuffHelper.s_instance.getPropertyBuff(this.expData, BuffType.FACILITY_CAPACITY)) / 100;
        const produceCriticalBuff = Math.floor(EmployeePropertyBuffHelper.s_instance.getPropertyBuff(this.expData, BuffType.FACILITY_CRIT)) / 100;
        const produceTimeBuff = Math.floor(EmployeePropertyBuffHelper.s_instance.getPropertyBuff(this.expData, BuffType.PRODUCE_FACILITY)) / 100;
        const makeCriticalBuff = Math.floor(EmployeePropertyBuffHelper.s_instance.getPropertyBuff(this.expData, BuffType.FORMULA_MANUFACTURE_CRIT)) / 100;
        const makeTimeBuff = Math.floor(EmployeePropertyBuffHelper.s_instance.getPropertyBuff(this.expData, BuffType.FORMULA_MANUFACTURE_TIME)) / 100;
        const exploreProduceUp = Math.floor(EmployeePropertyBuffHelper.s_instance.getPropertyBuff(this.expData, BuffType.EXPLORE_PRODUCE)) / 100;
        const exploreSpecialUp = Math.floor(EmployeePropertyBuffHelper.s_instance.getPropertyBuff(this.expData, BuffType.EXPLORE_SPECIAL_ITEM)) / 100;
        const exploreTime = Math.floor(EmployeePropertyBuffHelper.s_instance.getPropertyBuff(this.expData, BuffType.EXPLORE_TIME)) / 100;
        this.workBuffLabels[WorkBuffType.material_capacity].string = "+" + produceCapacityBuff + "%";
        this.workBuffLabels[WorkBuffType.material_crit].string = "+" + produceCriticalBuff + "%";
        this.workBuffLabels[WorkBuffType.material_speed].string = "+" + produceTimeBuff + "%";
        this.workBuffLabels[WorkBuffType.make_cirt].string = "+" + makeCriticalBuff + "%";
        this.workBuffLabels[WorkBuffType.make_speed].string = "-" + makeTimeBuff + "%";
        this.workBuffLabels[WorkBuffType.explore_produce].string = "+" + exploreProduceUp + "%";
        this.workBuffLabels[WorkBuffType.explore_special].string = "+" + exploreSpecialUp + "%";
        this.workBuffLabels[WorkBuffType.explore_speed].string = "-" + exploreTime + "%";
    }

    onHide() {

    }

}

enum BattleAttrType {
    life = 0,
    attack = 1,
    hit = 2,
    agility = 3,
    crit = 4,
    crit_immune = 5,
    crit_damage = 6,
    crit_Resistance = 7,
    damage_enforce = 8,
    defend = 9
}

enum WorkBuffType {
    material_capacity = 0,
    explore_produce = 1,
    material_crit = 2,
    make_cirt = 3,
    explore_special = 4,
    material_speed = 5,
    make_speed = 6,
    explore_speed = 7
}