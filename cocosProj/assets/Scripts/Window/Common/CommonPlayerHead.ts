import GameDataManager from "../../../Scripts/DataManager/GameDataManager";
import MissionManager from "../../../Scripts/DataManager/MissionManager";
import { FriendData } from "../../../Scripts/DataManager/NetworkManager";
import BaseComp from "../../../Scripts/Framework/UI/BaseComp";
import Loader from "../../../Scripts/Utils/Loader";

const { ccclass, property } = cc._decorator;

@ccclass
export default class CommonPlayerHead extends BaseComp {

    @property(cc.Label) playerNameLabel: cc.Label = null;
    @property(cc.Sprite) playerIconSprite: cc.Sprite = null;
    @property(cc.Sprite) headFrameSprite: cc.Sprite = null;
    @property(cc.Label) playerLevelLabel: cc.Label = null;
    @property(cc.Label) playerBattlePointLabel: cc.Label = null;

    public data: FriendData;
    public cb_click: Function;
    initWithFriendData(data: FriendData) {
        this.data = data;
        this.playerNameLabel.string = data.playerName;
        const lvTbl = MissionManager.s_instance.getMissionLvTbl(data.level);
        this.playerLevelLabel.string = lvTbl.LevelName;
        this.playerBattlePointLabel.string = data.battlePoint.toString();
        const employeeTbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(data.playerIcon)
        Loader.loadEmployeeIconImg(employeeTbl.Img, (img) => {
            if (this.playerIconSprite) this.playerIconSprite.spriteFrame = img;
        });
        //头像框
        const _tbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(data.headFrame);
        if (_tbl) {
            Loader.loadCommonById(_tbl.id, (img: cc.SpriteFrame) => {
                this.headFrameSprite.spriteFrame = img;
            })
        }
    }
    onItemClick() {
        if (this.cb_click) {
            this.cb_click()
        }
    }
}
