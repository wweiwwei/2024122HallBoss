import GameDef from "../../../Config/GameDef";
import { CardInfo } from "../../../DataManager/CardPoolManager";
import GameDataManager from "../../../DataManager/GameDataManager";
import SoundTool from "../../../DataTool/SoundTool";
import BaseComp from "../../../Framework/UI/BaseComp";
import Loader from "../../../Utils/Loader";

const { ccclass, property } = cc._decorator;

@ccclass
export default class CardItem extends BaseComp {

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
    CardOutLight: cc.Node = null;

    @property(cc.Node)
    cardLoopParticle: cc.Node = null;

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

    @property(cc.Label)
    fragCount: cc.Label = null;

    refresh(hero: CardInfo) {
        this.progressNode.active = false;
        this.bubble.active = false;
        this.countLabel.node.active = false;
        const colors = [new cc.Color(44, 255, 145), new cc.Color(44, 204, 255), new cc.Color(188, 128, 218), new cc.Color(255, 219, 75), new cc.Color(255, 219, 75)];
        let tbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(hero.id);
        if (tbl.Quality < 1) {
            this.CardOutLight.active = false;
            this.cardLoopParticle.active = false;
        } else if (tbl.Quality < 2) {
            this.CardOutLight.active = true;
            this.CardOutLight.color = colors[tbl.Quality];
            this.cardLoopParticle.active = false;
        } else {
            this.CardOutLight.active = true;
            this.CardOutLight.color = colors[tbl.Quality];
            this.cardLoopParticle.active = true;
            let particle = this.cardLoopParticle.getComponent(cc.ParticleSystem);
            particle.startColor = particle.endColor = colors[tbl.Quality];
        }

        if (tbl.Quality <= 1) {
            SoundTool.playEffect(GameDef.SoundNormalCard, 2);
        } else if (tbl.Quality === 2) {
            SoundTool.playEffect(GameDef.SoundPurpleCard, 2);
        } else {
            SoundTool.playEffect(GameDef.SoundGoldCard, 2);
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
        if (tbl.Quality == 3) {
            this.node.getComponent(cc.Animation).play("LuckyRewardWindow_gold", 0);
        } else if (tbl.Quality == 2) {
            this.node.getComponent(cc.Animation).play("LuckyRewardWindow_purple", 0);
        } else {
            this.node.getComponent(cc.Animation).play(null, 0);
        }
    }

}
