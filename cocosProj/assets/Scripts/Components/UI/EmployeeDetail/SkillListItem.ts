import EventName from "../../../Config/EventName";
import EmployeeManager from "../../../DataManager/EmployeeManager";
import GameDataManager from "../../../DataManager/GameDataManager";
import { message } from "../../../Framework/Decorator";
import { Dispatcher } from "../../../Framework/Events/Dispatcher";
import BaseComp from "../../../Framework/UI/BaseComp";
import Loader from "../../../Utils/Loader";
import UIHelper from "../../../Utils/UIHelper";


const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu('Comps/UI/SkillListItem')
export default class SkillListItem extends BaseComp {

    @property(cc.Sprite)
    iconSp: cc.Sprite = null;

    @property(cc.Sprite)
    marginSp: cc.Sprite = null;

    @property(cc.Label)
    nameLbl: cc.Label = null;

    @property([cc.Color])
    nameColor: cc.Color[] = [];

    @property([cc.SpriteFrame])
    marginImg: cc.SpriteFrame[] = [];

    @property(cc.Node)
    skillTip: cc.Node = null;

    @property(cc.Label)
    skillTipLabel: cc.Label = null;

    @property([cc.Node])
    SpecialSkillNode: cc.Node[] = [];

    private skillId: number;
    private lockTip: string;

    init(id: number, lockTip: string = "") {
        this.lockTip = lockTip;
        this.skillId = id;
        this.skillTip.active = false;
        this.SpecialSkillNode.forEach(node => {
            node.active = EmployeeManager.s_instance.isSpecialSkill(id);
        });
        if (this.skillId > 10) {
            const tbl = GameDataManager.s_instance.getConfigPool().getSkillsTblById(id);
            this.iconSp.node.active = true;
            Loader.loadSkillImg(tbl.Img, (img: cc.SpriteFrame) => {
                this.iconSp.spriteFrame = img;
                this.iconSp.node.scale = 80 / img.getRect().height;
            })
            this.marginSp.spriteFrame = this.marginImg[tbl.Quality];
            this.nameLbl.string = tbl.Name;
            this.nameLbl.node.color = this.nameColor[tbl.Quality];
        } else {
            this.iconSp.node.active = false;
            this.nameLbl.string = MultilingualAllCode.GameDef.Skill.lock;
            this.marginSp.spriteFrame = this.marginImg[4];
            this.nameLbl.node.color = this.nameColor[4];
        }

    }

    onItemClicked() {
        Dispatcher.dispatchEvent(EventName.setSkillTip, [this.skillId]);
        if (!this.skillTip.active) {
            this.showTip();
        } else {
            this.hideTip(-1);
        }
    }

    showTip() {
        this.skillTip.active = true;
        if (this.skillId > 10) {
            const tbl = GameDataManager.s_instance.getConfigPool().getSkillsTblById(this.skillId);
            this.skillTipLabel.string = UIHelper.getSkillDesc(tbl);
            this.scheduleOnce(() => {
                UIHelper.paddingParentNode(this.skillTipLabel.node, 10);
            }, 0)
        } else {
            this.skillTipLabel.string = this.lockTip;
            this.scheduleOnce(() => {
                UIHelper.paddingParentNode(this.skillTipLabel.node, 10);
            }, 0)
        }
    }

    @message(EventName.setSkillTip)
    hideTip(skillId: number) {
        if (skillId !== this.skillId) {
            this.skillTip.active = false;
        }
    }
}
