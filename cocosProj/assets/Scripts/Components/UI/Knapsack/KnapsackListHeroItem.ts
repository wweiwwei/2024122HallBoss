import { CardInfo } from "../../../DataManager/CardPoolManager";
import GameDataManager from "../../../DataManager/GameDataManager";
import BaseComp from "../../../Framework/UI/BaseComp";
import Loader from "../../../Utils/Loader";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu('Comps/Make/KnapsackListHeroItem')
export default class KnapsackListHeroItem extends BaseComp {

    @property(cc.Node)
    Frag: cc.Node = null;
    @property(cc.Sprite)
    FragIcon: cc.Sprite = null;
    @property(cc.Label)
    fragCount: cc.Label = null;


    @property(cc.Node)
    heroNode: cc.Node = null;

    @property(cc.Sprite)
    heroSp: cc.Sprite = null;
    //ss
    @property(cc.Sprite)
    quality: cc.Sprite = null;
    //品质底图
    @property(cc.Sprite)
    bg: cc.Sprite = null;

    @property([cc.SpriteFrame])
    coinImgList: cc.SpriteFrame[] = [];

    init(cardInfo: CardInfo) {
        this.node.scale = 0.8
        this.Frag.active = cardInfo.isFrag;

        let tbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(cardInfo.id);
        this.bg.spriteFrame = this.coinImgList[tbl.Quality];
        this.heroNode.active = !cardInfo.isFrag;
        this.fragCount.string = "x" + cardInfo.fragCount.toString();
        this.quality.node.active = !cardInfo.isFrag;
        // this.bg.spriteFrame = GlobalResource.getEmployeeFrame(cardInfo.id);
        this.quality.spriteFrame = GlobalResource.getEmployeeQualityChar(cardInfo.id);
        Loader.loadEmployeeIconImg(tbl.Img, (sp: cc.SpriteFrame) => {
            if (this.heroSp) {
                this.heroSp.spriteFrame = sp;
            }
        });
        Loader.loadEmployeeIconImg(tbl.Img, (img) => {
            this.FragIcon.spriteFrame = img;
        })
    }
}