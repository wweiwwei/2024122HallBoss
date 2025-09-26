import EventName from "../../Config/EventName";
import GameDef from "../../Config/GameDef";
import EmployeeManager from "../../DataManager/EmployeeManager";
import FacilityManager from "../../DataManager/FacilityManager";
import GameDataManager from "../../DataManager/GameDataManager";
import { message } from "../../Framework/Decorator";
import BaseComp from "../../Framework/UI/BaseComp";
import WindowHelper from "../../Helper/WindowHelper";
import { EmployeeTbl } from "../../tblDataManager/EmployeeTbl";
import Loader from "../../Utils/Loader";

const { ccclass, property, menu } = cc._decorator;
@ccclass
@menu("Comps/RecruitBtn")
export default class RecruitBtn extends BaseComp {
    @property(cc.Sprite)
    iconSp: cc.Sprite = null;

    @property(cc.SpriteFrame)
    addSpr: cc.SpriteFrame = null;

    @property(cc.Sprite)
    bgSp: cc.Sprite = null;

    @property([cc.SpriteFrame])
    bgImgs: cc.SpriteFrame[] = [];

    @property(cc.Prefab)
    guidePrefab: cc.Prefab = null;

    private facilityId: number = -1;
    private guideNode: cc.Node = null;

    init(facilityId: number, facilityNode: cc.Node) {
        this.facilityId = facilityId;
        let comp = facilityNode.addComponent(removeNode);
        comp.removeNode = this.node;
        this.refreshIcon();
        this.checkGuide();
    }

    @message(EventName.refFacilityEmployee)
    refreshIcon() {
        if (GameDef.SystemInclude.serverSettlement) {

        } else {
            this.iconSp.node.parent.getComponent(cc.Button).interactable = false;
            this.iconSp.node.parent.opacity = 0;
            let uniqueId = FacilityManager.s_instance.getEmployeeSlot(this.facilityId);
            if (uniqueId > -1) {
                const expData = EmployeeManager.s_instance.getEmployeeExpDataById(uniqueId);
                let tbl: EmployeeTbl = null;
                if (expData) tbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(expData.getId());
                if (tbl) {
                    this.iconSp.node.parent.getComponent(cc.Button).interactable = true;
                    this.iconSp.node.parent.opacity = 255;
                    Loader.loadEmployeeIconImg(tbl.Img, (spr: cc.SpriteFrame) => {
                        this.iconSp.spriteFrame = spr;
                        this.iconSp.node.scale = 50 / spr.getRect().height;
                        this.bgSp.spriteFrame = this.bgImgs[tbl.Quality > 3 ? 3 : tbl.Quality];
                    })
                } else {
                    this.iconSp.spriteFrame = this.addSpr;
                    this.iconSp.node.scale = 1;
                    this.bgSp.spriteFrame = this.bgImgs[0];
                }
            } else {
                this.iconSp.spriteFrame = this.addSpr;
                this.iconSp.node.scale = 1;
                this.bgSp.spriteFrame = this.bgImgs[0];
            }
        }
    }

    onEnable() {
        this.checkGuide();
    }

    @message([EventName.refAchevementMission, EventName.showAddEmployeeBubble, EventName.unlockEmployeeInFacility])
    checkGuide() {
        if (GameDef.SystemInclude.serverSettlement) {

        } else {
            // if (this.facilityId === 110001 && WeakGuideHelper.s_instance.isShowEmployeeFacilityGuide() && !this.guideNode) {
            //     this.guideNode = cc.instantiate(this.guidePrefab);
            //     this.node.addChild(this.guideNode);
            // }
        }
    }

    onClicked() {
        // if (this.guideNode) {
        //     this.guideNode.active = false;
        // }
        WindowHelper.s_instance.openWnd("Arrange", null, [this.facilityId]);
    }
}

export class removeNode extends cc.Component {
    public removeNode: cc.Node = null;

    onDestroy() {
        if (this.removeNode) this.removeNode.destroy();
    }
}