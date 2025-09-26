import BattleManager from "../../Scripts/DataManager/BattleManager";
import SkinManager from "../../Scripts/DataManager/SkinManager";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import WindowName from "./WindowName";

const { ccclass, property, menu } = cc._decorator;

@ccclass
export default class SkinSelectWindow extends BaseWindow {

    @property(cc.Label)
    nameLbl: cc.Label = null;

    @property(cc.Sprite)
    iconSp: cc.Sprite = null;

    @property([cc.SpriteFrame])
    coinImgList: cc.SpriteFrame[] = [];

    @property(cc.Label)
    floorName: cc.Label = null;

    @property(cc.Node)
    selected: cc.Node = null;

    private curFloor: number = 1;
    private maxFloor: number = 1;
    private minFloor: number = 1;

    private info;
    private tbl;

    onShown(args?: any[]) {
        this.info = args[0];
        this.tbl = args[1];
        let id = args[2];
        this.curFloor = 1;
        this.maxFloor = BattleManager.s_instance.getMaxFloor();
        this.showFloorText();
        this.nameLbl.string = this.tbl.Name;
        let skinType = SkinManager.s_instance.getSkinType();
        if (id == skinType.forestType) {
            this.iconSp.spriteFrame = this.coinImgList[0];
        } else if (id == skinType.snowType) {
            this.iconSp.spriteFrame = this.coinImgList[1];
        } else if (id == skinType.valentine) {
            this.iconSp.spriteFrame = this.coinImgList[2];
        } else if (id == skinType.classic) {
            this.iconSp.spriteFrame = this.coinImgList[3];
        }
    }

    onHide() {

    }

    updateSelected() {
        let skinType = SkinManager.s_instance.querySkinInfoByFloor(this.curFloor - 1)
        if (skinType == 0) {
            this.selected.active = false;
        } else {
            this.selected.active = true;
        }
    }

    showFloorText() {
        this.floorName.string = "" + this.curFloor;
        this.updateSelected();
    }

    onLeftClick() {
        this.curFloor -= 1;
        if (this.curFloor <= 0) {
            this.curFloor = this.maxFloor;
        }
        this.showFloorText()
    }

    onRightClick() {
        this.curFloor += 1;
        if (this.curFloor > this.maxFloor) {
            this.curFloor = this.minFloor;
        }
        this.showFloorText()
    }

    onClickUse() {
        this.info.floor = this.curFloor - 1;
        SkinManager.s_instance.changeSkinInfo(this.info);
        this.onClose()
    }

    onClose() {
        WindowHelper.s_instance.closeWnd(WindowName.SkinSelectWindow);
    }
}
