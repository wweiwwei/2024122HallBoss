import { CardInfo } from "../../../DataManager/CardPoolManager";
import GameDataManager from "../../../DataManager/GameDataManager";
import BaseComp from "../../../Framework/UI/BaseComp";
import Loader from "../../../Utils/Loader";

const { ccclass, property } = cc._decorator;

@ccclass
export default class CardItemSettlement extends BaseComp {

    @property(cc.Node)
    Frag: cc.Node = null;

    @property(cc.Sprite)
    FragIcon: cc.Sprite = null;

    @property(cc.Node)
    icon: cc.Node = null;

    @property(cc.Sprite)
    bg: cc.Sprite = null;

    @property(cc.Label)
    nameLabel: cc.Label = null;

    @property(cc.Label)
    countLabel: cc.Label = null;

    @property(cc.Sprite)
    progressSp: cc.Sprite = null;

    @property(cc.Label)
    ProgressLabel: cc.Label = null;

    @property(cc.Node)
    progressNode: cc.Node = null;

    @property([cc.SpriteFrame])
    progressImgs: cc.SpriteFrame[] = [];

    @property([cc.SpriteFrame])
    quailtyBgImgs: cc.SpriteFrame[] = [];

    @property(cc.Node)
    bubble: cc.Node = null;

    @property(cc.Node)
    canBreakNode: cc.Node = null;

    @property(cc.Node)
    newEmployeeNode: cc.Node = null;

    @property(cc.Node)
    newIconNode: cc.Node = null;

    @property(cc.Node)
    outlineNode: cc.Node = null;

    @property(cc.Label)
    fragCount: cc.Label = null;

    refresh(hero: CardInfo) {
        this.progressNode.active = false;
        this.bubble.active = false;
        this.countLabel.node.active = false;
        const colors = [new cc.Color(44, 255, 145), new cc.Color(44, 204, 255), new cc.Color(188, 128, 218), new cc.Color(255, 219, 75), new cc.Color(255, 219, 75)];
        let tbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(hero.id);
        if (tbl.Quality < 1) {
            this.outlineNode.active = false;
        } else if (tbl.Quality < 2) {
            this.outlineNode.active = true;
            this.outlineNode.color = colors[tbl.Quality];
        } else {
            this.outlineNode.active = true;
            this.outlineNode.color = colors[tbl.Quality];
        }

        if (hero.isNew) {
            this.newEmployeeNode.active = true;
            this.newIconNode.active = true;
            this.newEmployeeNode.color = colors[tbl.Quality];
            this.newIconNode.color = new cc.Color(255, 255, 255);
        } else {
            this.newEmployeeNode.active = false;
            this.newIconNode.active = false;
        }

        this.nameLabel.string = tbl.Name;
        this.bg.spriteFrame = this.quailtyBgImgs[tbl.Quality];
        this.Frag.active = hero.isFrag;
        this.icon.active = !hero.isFrag;
        this.fragCount.string = "x" + hero.fragCount.toString();
        Loader.loadEmployeeSpine(tbl.Img, (spine) => {
            this.icon.getComponent(sp.Skeleton).skeletonData = spine;
            this.icon.getComponent(sp.Skeleton).animation = "idle";
        })
        Loader.loadEmployeeIconImg(tbl.Img, (img) => {
            this.FragIcon.spriteFrame = img;
        })
    }

}
