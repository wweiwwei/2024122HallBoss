import EventName from "../../../Config/EventName";
import NewYearManager from "../../../DataManager/NewYearManager";
import { CLICKLOCK, message } from "../../../Framework/Decorator";
import BaseComp from "../../../Framework/UI/BaseComp";
import ToastHelper from "../../../Helper/ToastHelper";
import { JigsawPngTbl } from "../../../tblDataManager/JigsawPngTbl";
import Loader from "../../../Utils/Loader";

const { ccclass, property } = cc._decorator;


@ccclass
export default class JigsawPngItem extends BaseComp {
    @property(cc.Sprite)
    iconSp: cc.Sprite = null;

    private index: number = 0;
    private info: JigsawPngTbl

    init(index: number) {
        this.index = index;
        let info = NewYearManager.s_instance.getJigsawPngTblByIndex(index);
        this.info = info;
        Loader.loadJingsawImg(info.PngName, (img: cc.SpriteFrame) => {
            this.iconSp.spriteFrame = img;
        }, () => { })

        this.setPngState();
    }

    @message([EventName.openPngUnlock])
    setPngState() {
        let normalMaterial: cc.Material = GlobalResource.getNormalMaterial();
        let greyMaterial: cc.Material = GlobalResource.getGreyMaterial();

        let bol = NewYearManager.s_instance.checkPngIsUnlock(this.index);

        if (bol) {
            this.iconSp.setMaterial(0, normalMaterial);
        } else {
            this.iconSp.setMaterial(0, greyMaterial);
        }
    }

    @CLICKLOCK(0.2)
    onUnlockPngClick() {
        if (!NewYearManager.s_instance.isNewYearActEnd()) {
            ToastHelper.showTip("gkey_3470");
            return;
        }

        let bol = NewYearManager.s_instance.checkPngIsUnlock(this.index);
        if (bol) {
            ToastHelper.showTip("gkey_5785");
            return;
        }
        let tigerSum = NewYearManager.s_instance.getTigerIconSum()
        if (tigerSum >= this.info.Cost) {
            ToastHelper.showTip("gkey_5787");
            NewYearManager.s_instance.openPngUnlock(this.index, this.info);
            this.node.getComponent(cc.Animation).play();
        } else {
            ToastHelper.showTip("gkey_5786");
        }
    }
}
