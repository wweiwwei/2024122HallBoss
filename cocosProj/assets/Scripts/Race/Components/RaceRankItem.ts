import GameDataManager from "../../DataManager/GameDataManager";
import BaseComp from "../../Framework/UI/BaseComp";
import Loader from "../../Utils/Loader";
import numToString from "../../Utils/numToString";
import { RacePlayerRankData } from "../RaceNetworkHelper";
import RaceRankStar from "./RaceRankStar";

const { ccclass, property, menu } = cc._decorator;
@ccclass
export default class RaceRankItem extends BaseComp {

    @property(cc.Sprite) iconSp: cc.Sprite = null;
    @property(cc.SpriteFrame) otherBgImg: cc.SpriteFrame = null;
    @property(cc.SpriteFrame) selfBgImg: cc.SpriteFrame = null;
    @property(cc.Sprite) BgSp: cc.Sprite = null;
    @property(cc.Label) NameLabel: cc.Label = null;
    @property(cc.Label) PointLabel: cc.Label = null;
    @property(cc.Label) NegoLabel: cc.Label = null;
    @property(RaceRankStar) Star: RaceRankStar = null;
    @property(cc.Sprite) headFrame: cc.Sprite = null;
    init(data: RacePlayerRankData, rank: number, extra: number) {
        const tbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(data.playerIcon);
        Loader.loadEmployeeIconImg(tbl.Img, (img: cc.SpriteFrame) => {
            this.iconSp.spriteFrame = img;
        })
        if (this.BgSp) {
            this.BgSp.spriteFrame = data.playerId === Number(GameDataManager.s_instance.getUserId()) ? this.selfBgImg : this.otherBgImg;
        }
        this.NameLabel.string = data.playerName;
        this.PointLabel.string = data.point.toString();
        if (extra > 0) {
            this.PointLabel.string += `(+${extra})`;
        }
        this.NegoLabel.string = data.battlePoint > 1000000 ? numToString.s_instance.getNumStringMoreDetail(data.battlePoint) : data.battlePoint.toString();
        this.Star.init(rank, data.playerId === Number(GameDataManager.s_instance.getUserId()));
        //头像框
        const _tbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(data.headFrame);
        if (_tbl) {
            Loader.loadCommonById(_tbl.id, (img: cc.SpriteFrame) => {
                this.headFrame.spriteFrame = img;
            })
        }
    }

}
