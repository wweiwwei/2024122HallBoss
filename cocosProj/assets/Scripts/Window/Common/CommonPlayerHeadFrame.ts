import EventName from "../../../Scripts/Config/EventName";
import KnapsackManager from "../../../Scripts/DataManager/KnapsackManager";
import { message } from "../../../Scripts/Framework/Decorator";
import BaseComp from "../../../Scripts/Framework/UI/BaseComp";
import Global from "../../../Scripts/Utils/Global";
import Loader from "../../../Scripts/Utils/Loader";

const { ccclass, property } = cc._decorator;

@ccclass
export default class CommonPlayerHeadFrame extends BaseComp {

    @property(cc.Sprite) headFrameSprite: cc.Sprite = null;

    private row_frame: cc.SpriteFrame = null;
    initOnLoad() {
        this.row_frame = this.headFrameSprite.spriteFrame
    }

    @message([EventName.Presonal])
    updateHeadFrame() {
        const _tbl = GTable.getMaterialTblById(Global.s_instance.avatar.headFrame);
        let count = KnapsackManager.s_instance.getGoodsById(Global.s_instance.avatar.headFrame)
        if (_tbl && count > 0) {
            Loader.loadCommonById(_tbl.id, (img: cc.SpriteFrame) => {
                this.headFrameSprite.spriteFrame = img;
            })
        } else {
            this.headFrameSprite.spriteFrame = this.row_frame;
        }
    }
}
