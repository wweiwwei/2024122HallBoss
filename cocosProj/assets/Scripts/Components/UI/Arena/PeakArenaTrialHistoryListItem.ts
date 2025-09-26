import GameDataManager from "../../../DataManager/GameDataManager";
import { PeakArenaTrialHistoryItem } from "../../../DataManager/NetworkManager";
import BaseComp from "../../../Framework/UI/BaseComp";
import RaceRankStar from "../../../Race/Components/RaceRankStar";
import { EmployeeTbl } from "../../../tblDataManager/EmployeeTbl";
import Loader from "../../../Utils/Loader";

const { ccclass, property } = cc._decorator;

@ccclass
export default class PeakArenaTrialHistoryListItem extends BaseComp {
    @property(cc.Label) playerName: cc.Label = null;
    @property(cc.Label) score: cc.Label = null;
    @property(cc.Label) powerNum: cc.Label = null;
    @property(cc.Sprite) roleIcon: cc.Sprite = null;
    @property(cc.Sprite) headFrame: cc.Sprite = null;
    @property(RaceRankStar) Star: RaceRankStar = null;
    @property(cc.Node) win: cc.Node = null;
    @property(cc.Node) lose: cc.Node = null;
    @property(cc.Node) bye: cc.Node = null;
    init(info: PeakArenaTrialHistoryItem) {
        if (info.playerId === -1) {
            this.roundNull(info)
            return
        }
        // //排名
        // this.Star.init(info.rank, false);
        //名字
        this.playerName.string = info.playerName;
        // //谈判力
        this.powerNum.string = info.battlePoint.toString();
        // //积分
        this.score.string = info.pointChange > 0 ? `+${info.pointChange}` : `${info.pointChange}`
        // //头像
        const tbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(info.playerIcon);
        Loader.loadEmployeeIconImg(tbl.Img, (img: cc.SpriteFrame) => {
            this.roleIcon.spriteFrame = img;
        })
        // //头像框
        const _tbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(info.headFrame);
        if (_tbl) {
            Loader.loadCommonById(_tbl.id, (img: cc.SpriteFrame) => {
                this.headFrame.spriteFrame = img;
            })
        }
        this.win.active = info.isWin;
        this.lose.active = !info.isWin;
    }

    roundNull(info: PeakArenaTrialHistoryItem) {
        const tbl2: Object = GTable.getAllEmployeeTbl();
        const arr = Object.values(tbl2);
        var random = Math.floor(Math.random() * arr.length);
        const et: EmployeeTbl = arr[random];

        var nameArr = ["gkey_5845", "gkey_5846", "gkey_5847"];
        this.playerName.string = nameArr[Math.floor(Math.random() * nameArr.length)];
        // //谈判力
        this.powerNum.string = "0";
        // //积分
        this.score.string = "0"; //> 0 ? `+${info.pointChange}` : `${info.pointChange}`
        // //头像
        Loader.loadEmployeeIconImg(et.Img, (img: cc.SpriteFrame) => {
            this.roleIcon.spriteFrame = img;
        })
        // if (et.id) {
        //     Loader.loadCommonById(et.id, (img: cc.SpriteFrame) => {
        //         this.headFrame.spriteFrame = img;
        //     })
        // }

        this.bye.active = true
    }
}
