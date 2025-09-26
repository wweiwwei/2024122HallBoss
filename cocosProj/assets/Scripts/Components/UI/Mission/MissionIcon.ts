import EventName from "../../../Config/EventName";
import GameDef from "../../../Config/GameDef";
import GameDataManager from "../../../DataManager/GameDataManager";
import MissionManager, { LvMissionDataHelper, MissionRequireState, MissionState } from "../../../DataManager/MissionManager";
import PlayerManager from "../../../DataManager/PlayerManager";
import { message } from "../../../Framework/Decorator";
import { Dispatcher } from "../../../Framework/Events/Dispatcher";
import BaseComp from "../../../Framework/UI/BaseComp";
import WindowHelper from "../../../Helper/WindowHelper";
import Loader from "../../../Utils/Loader";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu('Comps/Mission/MissionIcon')
export default class MissionIcon extends BaseComp {

    @property(cc.Node)
    chosenMargin: cc.Node = null;

    @property(cc.Material)
    normalMaterial: cc.Material = null;

    @property(cc.Material)
    greyMaterial: cc.Material = null;

    @property(cc.Sprite)
    missionIconSp: cc.Sprite = null;

    @property(cc.Sprite)
    bgSp: cc.Sprite = null;

    @property([cc.Node])
    animationNodes: cc.Node[] = [];

    @property(cc.Graphics)
    LineGraphics: cc.Graphics = null;

    // @property(cc.Prefab)
    // missionNameLabelPrefab:cc.Prefab = null;

    @property(cc.Node)
    redDot: cc.Node = null;

    @property([cc.SpriteFrame])
    bgImg: cc.SpriteFrame[] = [];

    @property(cc.Node)
    missionNameBg: cc.Node = null;

    private missionId: number;

    init(id: number) {
        this.missionId = id;
        const tbl = GameDataManager.s_instance.getConfigPool().getMissionTblById(this.missionId);
        this.bgSp.spriteFrame = this.bgImg[tbl.Color];
        const row = tbl.Grid[0];
        const col = tbl.Grid[1];
        this.node.y = -GameDef.missionTree.height * (row - 1) - GameDef.missionTree.top;
        this.node.x = GameDef.missionTree.width * (col - 3);
        this.node.zIndex = this.node.y - 0.1 * this.node.x;

        this.animationNodes.forEach(node => node.active = false);
        this.refMission(0);

        // this.nameLabel = cc.instantiate(this.missionNameLabelPrefab);
        // this.nameLabel.getComponent(cc.Label).string = tbl.LevelName;
        Loader.loadMissionImg(tbl.Icon, (img: cc.SpriteFrame) => {
            this.missionIconSp.spriteFrame = img;
            this.missionIconSp.node.height = img.getRect().height;
            this.missionIconSp.node.width = img.getRect().width;
            this.missionIconSp.node.scale = 70 / Math.max(img.getRect().height, img.getRect().width);
        })
        const data = MissionManager.s_instance.getMissionData()[this.missionId];
        const lv = PlayerManager.s_instance.getLevel();
        if (lv < tbl.Level) {
            this.bgSp.setMaterial(0, this.greyMaterial);
            this.missionIconSp.setMaterial(0, this.greyMaterial);
            return;
        }
        if (!data) {
            this.bgSp.setMaterial(0, this.normalMaterial);
            this.missionIconSp.setMaterial(0, this.normalMaterial)
            return;
        }
    }

    @message(EventName.refMission)
    refMission(missionId: number) {
        if (MissionManager.s_instance.getMissionRequireState(this.missionId) === MissionRequireState.CAN_COMPLETE) {
            this.redDot.active = true;
        } else {
            this.redDot.active = false;
        }
        const data = MissionManager.s_instance.getMissionData()[this.missionId];
        if (!data) return;
        if (LvMissionDataHelper.getState(data) === MissionState.HAVE_GET) {
            if (this.missionId === missionId) {
                this.animationNodes.forEach(node => node.active = true);
                this.node.getComponent(cc.Animation).play("Missionicon_complete");
                this.node.getComponent(cc.Animation).on("stop", () => {
                    this.animationNodes.forEach(node => node.active = false);
                })
            }
            this.bgSp.setMaterial(0, this.normalMaterial);
            this.missionIconSp.setMaterial(0, this.normalMaterial);
        } else {
            this.bgSp.setMaterial(0, this.greyMaterial);
            this.missionIconSp.setMaterial(0, this.greyMaterial);
        }
    }

    onIconClicked() {
        Dispatcher.dispatchEvent(EventName.hideMissionWindowGuideNode, [this.missionId]);
        WindowHelper.s_instance.openWnd("MissionDetail", null, [this.missionId]);
    }

    setChosen() {
        this.chosenMargin.active = true;
    }

    hideChosen() {
        this.chosenMargin.active = false;
    }
}
