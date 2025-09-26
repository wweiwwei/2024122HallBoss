import GameDataManager from "../../../DataManager/GameDataManager";
import BaseComp from "../../../Framework/UI/BaseComp";
import { AreanaPlayerInfo } from "../../../Helper/ArenaNetWorkHelper";
import RaceRankStar from "../../../Race/Components/RaceRankStar";
import Loader from "../../../Utils/Loader";
import numToString from "../../../Utils/numToString";

const { ccclass, property } = cc._decorator;

@ccclass
export default class ArenaInfoListItem extends BaseComp {
    @property(cc.Label) playerName: cc.Label = null;
    @property(cc.Label) score: cc.Label = null;
    @property(cc.Label) powerNum: cc.Label = null;
    @property(cc.Sprite) roleIcon: cc.Sprite = null;
    @property(cc.Sprite) headFrame: cc.Sprite = null;
    @property(RaceRankStar) Star: RaceRankStar = null;

    init(info: AreanaPlayerInfo) {
        //排名
        this.Star.init(info.rank, false);
        //名字
        this.playerName.string = info.playerName;
        //谈判力
        this.powerNum.string = info.battlePoint.toString();
        //积分
        this.score.string = numToString.s_instance.getNumStringOn10000(info.point);;
        //头像
        const tbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(info.playerIcon);
        Loader.loadEmployeeIconImg(tbl.Img, (img: cc.SpriteFrame) => {
            this.roleIcon.spriteFrame = img;
        })
        //头像框
        const _tbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(info.headFrame);
        if (_tbl) {
            Loader.loadCommonById(_tbl.id, (img: cc.SpriteFrame) => {
                this.headFrame.spriteFrame = img;
            })
        }
    }
}
