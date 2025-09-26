import GameDataManager from "../../DataManager/GameDataManager";
import { PeakAreanaPlayerInfo } from "../../DataManager/NetworkManager";
import BaseComp from "../../Framework/UI/BaseComp";
import BitTool from "../../Utils/BitTool";
import Loader from "../../Utils/Loader";
import NodeHelper from "../../Utils/NodeHelper";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu('Comps/PlayerInfoItem')
export default class PlayerInfoItem extends BaseComp {

    @property(cc.Node) shown: cc.Node = null;
    @property(cc.Sprite) playerIcon: cc.Sprite = null;
    @property(cc.Label) playerName: cc.Label = null;
    @property(cc.Label) nego: cc.Label = null;
    @property(cc.Sprite) me: cc.Sprite = null;
    @property(cc.Sprite) bet: cc.Sprite = null;

    @property(cc.Node) hide: cc.Node = null;
    @property(cc.Label) rank: cc.Label = null;
    @property(cc.Label) stageWinCount: cc.Label = null;
    private info: PeakAreanaPlayerInfo = null;
    private callback: Function = null;
    init(arg: { info?: PeakAreanaPlayerInfo, position: { idx: number, rank: number, round: number }, curstage?: number, bBet?: boolean, stage?: number, callback?: Function }) {
        this.info = arg.info;
        this.callback = arg.callback
        if (!arg.info) {
            this.shown.active = false
            this.hide.active = true
            this.rank.string = arg.position.rank.toString()
            this.stageWinCount.node.active = false;
        } else {
            this.shown.active = true
            this.hide.active = false
            this.nego.node.active = false
            this.bet.node.active = arg.bBet

            if (arg.curstage <= 3 && BitTool.bitCount1(this.info.subWin[arg.curstage]) > 0) {
                this.stageWinCount.node.active = true;
                this.stageWinCount.string = `${BitTool.bitCount1(this.info.subWin[arg.curstage])}`
                this.stageWinCount.node.x = Math.abs(this.stageWinCount.node.x) * this.winCountDir(arg.position.idx)
            } else {
                this.stageWinCount.node.active = false;
            }

            if (arg.info.win < arg.stage) {//玩家被淘汰,置灰
                NodeHelper.setNodeGray(this.shown)
                // this.playerName.node.active = (arg.info.win === arg.position.round && arg.info.win >= 2)//四强以上淘汰也显示名字
                this.playerName.node.active = true
                this.playerName.string = arg.info.playerName

            } else {
                NodeHelper.setNodeNormal(this.shown)
                // this.playerName.node.active = (arg.info.win === arg.position.round)
                this.playerName.node.active = true
                this.playerName.string = arg.info.playerName
                // this.nego.node.active = true
            }
            let player = Number(GameDataManager.s_instance.getUserId())
            this.me.node.active = player == arg.info.playerId
            const tbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(arg.info.playerIcon);
            Loader.loadEmployeeIconImg(tbl.Img, (img: cc.SpriteFrame) => {
                this.playerIcon.spriteFrame = img;
            })
        }
    }
    winCountDir(idx: number) {
        let range = [
            [0, 3],
            [12, 15],
            [16, 17],
            [22, 23],
            [24, 24],
            [27, 27],
        ]
        let right = range.some(item => idx >= item[0] && idx <= item[1])
        return right ? -1 : 1
    }
    onItemClicked() {
        if (this.info && this.callback) {
            this.callback(this.info)
        }
    }

}