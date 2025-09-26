import GameDef from "../../../Config/GameDef";
import BaseComp from "../../../Framework/UI/BaseComp";
import BattleObject from "../../../Helper/Battle/BattleObject";
import BattleCalculateHelper from "../../../Helper/BattleCalculateHelper";
import BattleHelper, { BattleType } from "../../../Helper/BattleHelper";
import BattleIcon from "./BattleIcon";

const { ccclass, property, menu } = cc._decorator;
@ccclass
@menu("Comps/BattleList")
export default class BattleList extends BaseComp {

    @property(cc.Prefab)
    BattleIconPrefab: cc.Prefab = null;

    @property(cc.Node)
    IconContainer: cc.Node = null;

    @property(cc.Label)
    totalNego: cc.Label = null;

    private datas: BattleObject[];
    private Icons: cc.Node[];
    private isLeft: boolean;
    private currentIconIndex: number = 0;

    private inited = false;
    private needMove = false;
    private distance = 0; //达到220重置
    private speed = 220 / (GameDef.Battle.initOffset / GameDef.Battle.leaveSpeed);

    init(isLeft: boolean, datas: BattleObject[]) {
        this.isLeft = isLeft;
        this.datas = datas;
        let totalNego = 0;
        if (this.isLeft && (BattleHelper.s_instance.getBattleType() === BattleType.OutSideEnemy || BattleHelper.s_instance.getBattleType() === BattleType.YearBeast)) {
            this.datas.forEach(data => totalNego += BattleCalculateHelper.getBattlePointReduceHit(data));
        } else {
            this.datas.forEach(data => totalNego += BattleCalculateHelper.getBattlePoint(data));
        }
        this.totalNego.string = totalNego.toString();
        this.Icons = [];
        this.datas.forEach((data, index) => {
            const node = cc.instantiate(this.BattleIconPrefab);
            node.getComponent(BattleIcon).init(data, this.isLeft);
            this.IconContainer.addChild(node);
            this.Icons.push(node);
            node.y = 0;
            node.x = this.isLeft ? 280 - 220 * index : -280 + 220 * index;
        })
        this.inited = true;
    }

    subIcon() {
        this.Icons[this.currentIconIndex].getComponent(BattleIcon).setGrey();
        this.Icons[this.currentIconIndex].zIndex = this.currentIconIndex + 1;
        this.currentIconIndex++;
        this.needMove = true;
    }

    update(dt: number) {
        if (!this.inited) return;
        if (!this.needMove) return;
        let offset = this.speed * dt;
        this.distance += offset;
        if (this.distance >= 220) {
            const overdistance = this.distance - 220;
            offset -= overdistance;
            this.needMove = false;
            this.distance = 0;
        }
        this.Icons[this.currentIconIndex - 1].x += (this.isLeft ? -1 : 1) * offset * (this.Icons.length - 1);
        for (let i = 0; i < this.Icons.length; i++) {
            if (i !== this.currentIconIndex - 1) {
                this.Icons[i].x += (this.isLeft ? 1 : -1) * offset;
            }
        }

    }

}