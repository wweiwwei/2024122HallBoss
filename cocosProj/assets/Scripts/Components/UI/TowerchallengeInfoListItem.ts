import BaseComp from "../../Framework/UI/BaseComp";
const { ccclass, property } = cc._decorator;

@ccclass
export default class TowerchallengeInfoListItem extends BaseComp {
    @property(cc.Label) playerName: cc.Label = null;
    @property(cc.Label) score: cc.Label = null;
    @property(cc.Label) rank: cc.Label = null;
    @property(cc.Sprite) star1: cc.Sprite = null;
    @property(cc.Sprite) star2: cc.Sprite = null;
    @property(cc.Sprite) star3: cc.Sprite = null;
    @property(cc.Sprite) starNormal: cc.Sprite = null;
    init(args: { rank: number, name: string, lv: number }) {
        this.star1.node.active = args.rank === 1;
        this.star2.node.active = args.rank === 2;
        this.star3.node.active = args.rank === 3;
        this.starNormal.node.active = args.rank > 3;
        this.rank.node.active = args.rank > 3;
        this.rank.string = args.rank.toString()
        this.score.string = args.lv.toString()
        this.playerName.string = args.name.toString()
    }
}
