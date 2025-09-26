
import EventName from "../Config/EventName";
import BattleManager from "../DataManager/BattleManager";
import FacilityManager from "../DataManager/FacilityManager";
import { message } from "../Framework/Decorator";
import BaseComp from "../Framework/UI/BaseComp";
import WeakGuideHelper from "../Helper/WeakGuideHelper";
import NodeHelper from "../Utils/NodeHelper";

const { ccclass, property } = cc._decorator;

@ccclass
export default class WeakGuideController extends BaseComp {

    @property(cc.Prefab)
    GuidePrefab: cc.Prefab = null;

    private CaveNodes: Array<Array<cc.Node>>;
    private inited = false;

    @message(EventName.initWeakGuide)
    initWeakGuide(CaveNodes: Array<Array<cc.Node>>) {
        this.CaveNodes = CaveNodes;
        this.inited = true;
        this.checkBattleGuideShow();
        this.checkChestGuideShow();
    }

    private BattleGuideNode: cc.Node = null;

    @message([EventName.checkUnlockUI, EventName.refMapBlock])
    checkBattleGuideShow() {
        if (!this.inited) return;
        if (WeakGuideHelper.s_instance.isShowBattleGuide()) {
            if (cc.isValid(this.BattleGuideNode, true)) {
                this.BattleGuideNode = cc.instantiate(this.GuidePrefab);
                const challengeable = BattleManager.s_instance.getAllChallengeableFloor();
                this.node.addChild(this.BattleGuideNode);
                NodeHelper.setPosInNodeSpace(this.BattleGuideNode, cc.v2(), this.CaveNodes[challengeable.floor][challengeable.x[0]]);
            }
        } else {
            if (cc.isValid(this.BattleGuideNode)) {
                this.BattleGuideNode.destroy();
                this.BattleGuideNode = null;
            }
        }
    }

    private ChestGuideNode: cc.Node = null;

    @message([EventName.checkUnlockUI, EventName.refChest, EventName.CaveOpenAnimEnd])
    checkChestGuideShow() {
        if (!this.inited) return;
        // console.log(WeakGuideHelper.s_instance.isShowChestGuide());
        if (WeakGuideHelper.s_instance.isShowChestGuide()) {
            if (!this.ChestGuideNode) {
                const map = FacilityManager.s_instance.getMap();
                let x = 0;
                let y = 0;
                map.some((row, rI) => {
                    return row.some((id, cI) => {
                        if (id === 140017) {
                            x = cI;
                            y = rI;
                            return true;
                        } else {
                            return false;
                        }
                    });
                })
                if (x === 0 || y === 0) {
                    return;
                }
                this.ChestGuideNode = cc.instantiate(this.GuidePrefab);
                this.node.addChild(this.ChestGuideNode);
                NodeHelper.setPosInNodeSpace(this.ChestGuideNode, cc.v2(), this.CaveNodes[y][x]);
            }
        } else {
            if (this.ChestGuideNode) {
                this.ChestGuideNode.destroy();
                this.ChestGuideNode = null;
            }
        }
    }

}
