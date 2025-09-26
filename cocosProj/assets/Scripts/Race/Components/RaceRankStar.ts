import BaseComp from "../../Framework/UI/BaseComp";


const { ccclass, property, menu } = cc._decorator;
@ccclass
export default class RaceRankStar extends BaseComp {

    @property([cc.SpriteFrame])
    top3Img:cc.SpriteFrame[] = [];

    @property(cc.Sprite)
    bgSp:cc.Sprite = null;

    @property(cc.Label)
    rankLabel:cc.Label = null;

    @property(cc.SpriteFrame)
    otherStarBgImg:cc.SpriteFrame = null;

    @property(cc.SpriteFrame)
    selfStarBgImg:cc.SpriteFrame = null;

    init(rank:number,isSelf:boolean){
        if(rank<=3){
            this.rankLabel.node.active = false;
            this.bgSp.spriteFrame = this.top3Img[rank-1];
        }else{
            this.rankLabel.node.active = true;
            this.rankLabel.string = rank.toString();
            this.bgSp.spriteFrame = isSelf?this.selfStarBgImg:this.otherStarBgImg;
        }
    }

}
