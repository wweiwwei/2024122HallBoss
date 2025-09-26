import ManorManager from "../../Scripts/DataManager/ManorManager";
import { CLICKLOCK } from "../../Scripts/Framework/Decorator";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import { ManorMakeFormulaTbl } from "../../Scripts/tblDataManager/ManorMakeFormulaTbl";
import Loader from "../../Scripts/Utils/Loader";

const { ccclass, property } = cc._decorator;

@ccclass
export default class ManorManualItem extends cc.Component {
    @property(cc.Label) namelabel: cc.Label = null;
    @property(cc.Sprite) itemFrame: cc.Sprite = null;
    @property(cc.Sprite) icon: cc.Sprite = null;
    @property(cc.Node) lockNode: cc.Node = null;

    private tbl: ManorMakeFormulaTbl = null;
    // private isUnlock: boolean = false;

    init(tbl: ManorMakeFormulaTbl) {
        this.tbl = tbl;
        this.itemFrame.spriteFrame = GlobalResource.ItemFrameImgs[tbl.Quality - 1];
        this.namelabel.string = this.tbl.Name;
        const data = ManorManager.s_instance.get("isUnlockDecoration");
        const isUnlock = true//data.includes(tbl.id)//解锁限制
        this.lockNode.active = !isUnlock
        Loader.loadRes("Manor/Textures/Icon/bouquet/" + this.tbl.Img, cc.SpriteFrame, (res) => {
            if (res) this.icon.spriteFrame = res;
        });
    }

    @CLICKLOCK(0.2)
    onHandle() {
        //  打开详情
        WindowHelper.s_instance.openWnd("ManualDetailWindow", null, [this.tbl]);
    }

}
