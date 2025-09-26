import GodManager from "../../../DataManager/GodManager";
import { CLICKLOCK } from "../../../Framework/Decorator";
import BaseComp from "../../../Framework/UI/BaseComp";
import WindowHelper from "../../../Helper/WindowHelper";
import { StatueItemTbl } from "../../../tblDataManager/StatueItemTbl";
import Loader from "../../../Utils/Loader";

const { ccclass, property } = cc._decorator;

@ccclass
export default class LuckyItem extends BaseComp {
    @property(cc.Label) nameLabel: cc.Label = null;
    @property(cc.Sprite) iconSp: cc.Sprite = null;
    @property(cc.Label) unlockLabel: cc.Label = null;

    private statueItemTbl: StatueItemTbl = null;
    private isUnlock: boolean = false;

    init(statueItemTbl: StatueItemTbl) {
        this.statueItemTbl = statueItemTbl;
        this.showUi();
    }

    showUi() {
        let godLevel = GodManager.s_instance.get("godLevel");

        Loader.loadGodImg(this.statueItemTbl.Img, (img: cc.SpriteFrame) => {
            this.iconSp.spriteFrame = img;
        }, () => { });

        if (godLevel >= this.statueItemTbl.unlockLevel) {
            // 已经解锁了
            this.nameLabel.string = this.statueItemTbl.Name;
            this.iconSp.node.color = new cc.Color().fromHEX("#FFFFFF");
            this.unlockLabel.node.active = false;
            this.isUnlock = true;
        } else {
            // 未解锁了
            this.nameLabel.string = "???";
            this.iconSp.node.color = new cc.Color().fromHEX("#000000");
            this.unlockLabel.string =  LanguageTool.paramAppend("gkey_5806", [this.statueItemTbl.unlockLevel.toString()]);
            this.unlockLabel.node.active = true;
            this.isUnlock = false;
        }
    }

    // 按钮点击
    @CLICKLOCK(0.5, false)
    onClick() {
        // 进入到新的弹窗
        WindowHelper.s_instance.openWnd("BatchUpGodWindow", () => { }, [this.statueItemTbl.id, this.isUnlock]);
    }

}
