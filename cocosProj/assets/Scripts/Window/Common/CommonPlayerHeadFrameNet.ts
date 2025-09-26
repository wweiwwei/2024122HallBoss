import GameDataManager from "../../../Scripts/DataManager/GameDataManager";
import { FriendData } from "../../../Scripts/DataManager/NetworkManager";
import BaseComp from "../../../Scripts/Framework/UI/BaseComp";
import Loader from "../../../Scripts/Utils/Loader";

const { ccclass, property } = cc._decorator;

@ccclass
export default class CommonPlayerHeadFrameNet extends BaseComp {

    @property(cc.Sprite) headFrameSprite: cc.Sprite = null;

    private row_frame: cc.SpriteFrame = null;
    initOnLoad() {
        this.row_frame = this.headFrameSprite.spriteFrame
    }
    updateWithFriendData(data: FriendData) {
        //头像框
        const _tbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(data.headFrame);
        if (_tbl) {
            Loader.loadCommonById(_tbl.id, (img: cc.SpriteFrame) => {
                this.headFrameSprite.spriteFrame = img;
            })
        } else {
            this.headFrameSprite.spriteFrame = this.row_frame;
        }
    }
}
