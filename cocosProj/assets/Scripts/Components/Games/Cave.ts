import EventName from "../../Config/EventName";
import GameDef from "../../Config/GameDef";
import BattleManager, { CaveState } from "../../DataManager/BattleManager";
import FacilityManager from "../../DataManager/FacilityManager";
import MissionManager, { LvMissionDataHelper } from "../../DataManager/MissionManager";
import { message } from "../../Framework/Decorator";
import BaseComp from "../../Framework/UI/BaseComp";
import WindowHelper from "../../Helper/WindowHelper";
const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Comps/Cave")
export default class Cave extends BaseComp {
    @property([cc.SpriteFrame])
    imgs: cc.SpriteFrame[] = [];

    @property(cc.Sprite)
    sp: cc.Sprite = null;

    // @property(cc.Node)
    // unlockBtnNode:cc.Node =  null;

    @property([cc.Node])
    entranceNodes: cc.Node[] = [];

    @property([cc.SpriteFrame])
    entranceImg: cc.SpriteFrame[] = [];

    @property([cc.SpriteFrame])
    btnSprs: cc.SpriteFrame[] = [];

    @property([cc.SpriteFrame])
    challengeImgs: cc.SpriteFrame[] = [];

    private floor: number = -1;
    private x: number = -1;

    init(x: number, floor: number) {
        this.x = x;
        this.floor = floor;
        const style = GameDef.SystemInclude.serverSettlement ? GModel.facility.getFacilityByPos(this.x, this.floor) : FacilityManager.s_instance.getFacilityByPos(this.x, this.floor);
        if (isNaN(style)) {
            console.error("Cave Image Style Error")
            return;
        }
        this.sp.spriteFrame = this.imgs[style];
        this.floor = floor;
        this.hideStairEntrance();
        this.refreshBtnStatus();

        if (style == 3) {
            this.node.zIndex = 10;
            if (this.floor === 0) {
                this.entranceNodes[0].y += 5;
                this.entranceNodes[1].y += 3;
                this.entranceNodes[0].x += 17;
                this.entranceNodes[1].x += 17;
                this.entranceNodes[0].getComponent(cc.Sprite).spriteFrame = this.entranceImg[0];
                this.entranceNodes[1].getComponent(cc.Sprite).spriteFrame = this.entranceImg[1];
            }
        }
        this.CaveConquer();
    }

    showStairEntrance() {
        let max = GameDef.SystemInclude.serverSettlement ? GModel.facility.getMaxFloor() : BattleManager.s_instance.getMaxFloor();
        if (this.floor < max) {
            this.entranceNodes.forEach(node => node.active = true);
        }
    }

    hideStairEntrance() {
        this.entranceNodes.forEach(node => node.active = false);
    }

    refreshBtnStatus() {
        const style = GameDef.SystemInclude.serverSettlement ? GModel.facility.getFacilityByPos(this.x, this.floor) : FacilityManager.s_instance.getFacilityByPos(this.x, this.floor);
        if (style == 3) {
            this.showStairEntrance();
            let max = GameDef.SystemInclude.serverSettlement ? GModel.facility.getMaxFloor() : BattleManager.s_instance.getMaxFloor();
            if (this.floor >= max) {
                this.sp.spriteFrame = this.imgs[this.imgs.length - 1];
                // this.sp.spriteFrame = this.challengeImgs[CaveState.Challengeable_Stair];
            } else {
                this.sp.spriteFrame = this.imgs[style];
            }
            // if(max != this.floor){
            //     // this.unlockBtnNode.active = false;
            //     if(this.floor > max){
            //         this.sp.spriteFrame = this.imgs[this.imgs.length - 1];
            //     } else {
            //         this.sp.spriteFrame = this.imgs[style];    
            //     }
            // } else {
            //     this.sp.spriteFrame = this.imgs[this.imgs.length - 1];
            // }
        }
    }

    onUnlockClicked() {
        if (GameDef.SystemInclude.serverSettlement) {
            console.log("1")
            const missionId = GIndex.mission.unlockFloorMission.get(this.floor);
            if (!GModel.mission.isMissionComplete(missionId)) {
                console.log("3")
                LvMissionDataHelper.showUnlockTip(missionId);
            } else {
                console.log("4")
                WindowHelper.s_instance.openWnd("OpenFloor", null, [this.floor]);
            }
        } else {
            console.log("2")
            let missionId = MissionManager.s_instance.getUnlockFloorMission(this.floor)
            if (!MissionManager.s_instance.isMissionComplete(missionId)) {
                console.log("5")
                LvMissionDataHelper.showUnlockTip(missionId);
            } else {
                console.log("6")
                WindowHelper.s_instance.openWnd("OpenFloor", null, [this.floor]);
            }
        }
    }

    update() {
        const style = GameDef.SystemInclude.serverSettlement ? GModel.facility.getFacilityByPos(this.x, this.floor) : FacilityManager.s_instance.getFacilityByPos(this.x, this.floor);
        if (style == 3) {
            this.entranceNodes[2].active = this.entranceNodes[2].children.length > 0;
        }

    }

    @message(EventName.refMapBlock)
    CaveConquer() {
        const style = GameDef.SystemInclude.serverSettlement ? GModel.facility.getFacilityByPos(this.x, this.floor) : FacilityManager.s_instance.getFacilityByPos(this.x, this.floor);
        this.sp.spriteFrame = this.imgs[style];
        if (style == 3) {
            this.hideStairEntrance();
            this.refreshBtnStatus();
        }
        const caveState = GameDef.SystemInclude.serverSettlement ? GModel.facility.getCaveState(this.floor, this.x) : BattleManager.s_instance.getCaveState(this.floor, this.x);
        if (caveState !== CaveState.None) {
            this.sp.spriteFrame = this.challengeImgs[caveState];
            if (caveState === CaveState.UnderGroundBuilding_Left || caveState === CaveState.UnderGroundBuilding_Right) {
                this.node.children[0].active = false;
            }
        }
    }

}   