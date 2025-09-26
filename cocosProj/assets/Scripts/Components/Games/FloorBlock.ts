import EventName from "../../Config/EventName";
import { BattleMapConfigHelper } from "../../DataManager/BattleManager";
import GameDataManager from "../../DataManager/GameDataManager";
import { message } from "../../Framework/Decorator";
import BaseComp from "../../Framework/UI/BaseComp";
import Loader from "../../Utils/Loader";
const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu('Comps/Games/FloorBlock')
export default class FloorBlock extends BaseComp {

    @property(sp.Skeleton) spine: sp.Skeleton = null;
    @property(cc.Node) weakGuide: cc.Node = null;
    init(y: number, x: number) {
        const tbl = BattleMapConfigHelper.s_instance.getFloorMapTbl(y, x);
        const monsterTbl = GameDataManager.s_instance.getConfigPool().getMonsterTblById(tbl.Staff[0]);
        Loader.loadEmployeeSpine(monsterTbl.Img, (data) => {
            if (!this.spine) return;
            this.spine.skeletonData = data;
            this.spine.animation = "idle";
        })
    }
    @message([EventName.accConquerFloor])
    showWeakGuideTime(time: number) {
        this.weakGuide.active = true
        this.scheduleOnce(() => {
            this.weakGuide.active = false
        }, time || 3)
    }
}