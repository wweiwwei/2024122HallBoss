import GameDef from "../../../Config/GameDef";
import PlayerManager from "../../../DataManager/PlayerManager";
import TalentEffectManager from "../../../DataManager/TalentEffectManager";
import BaseComp from "../../../Framework/UI/BaseComp";
import ToastHelper from "../../../Helper/ToastHelper";
import { TalentEffectTbl } from "../../../tblDataManager/TalentEffectTbl";
import numToString from "../../../Utils/numToString";

const { ccclass, property, menu } = cc._decorator;

const TalentNameToInfo = {
    attack: { Title: "gkey_3706", iconsrc: "img_talenteffect_icon1" },
    life: { Title: "gkey_5310", iconsrc: "img_talenteffect_icon2" },
};

@ccclass
@menu('Comps/Mission/TalentListItem')
export default class TalentListItem extends BaseComp {

    @property(cc.Label) talentDes: cc.Label = null;
    @property(cc.Label) talentLv: cc.Label = null;
    @property(cc.Label) talentTitle: cc.Label = null;
    @property(cc.Sprite) talentIcon: cc.Sprite = null;
    @property(cc.Node) pannel: cc.Node = null;
    @property(cc.Label) talentBuffLabel: cc.Label = null;
    @property(cc.Animation) upgradeAnimation: cc.Animation = null;

    @property(cc.Node) pointDemand: cc.Node = null;
    @property(cc.Node) goldDemand: cc.Node = null;

    public talentName: string;
    init(talentName: string) {
        this.talentName = talentName;
        this.refTalentListItem();
    }
    refTalentListItem() {
        if (!this.talentName || !TalentNameToInfo[this.talentName]) return;

        let remainPoint = TalentEffectManager.s_instance.getRemainTalentPoint();
        let remainMoney = PlayerManager.s_instance.getMoney();
        let lv = TalentEffectManager.s_instance.getLvByTalentName(this.talentName);
        this.talentLv.string = String(lv);
        this.talentTitle.string = TalentNameToInfo[this.talentName]?.Title
        GAssets.load(GameDef.TalentEffImg + TalentNameToInfo[this.talentName]?.iconsrc, cc.SpriteFrame, (err, sp: cc.SpriteFrame) => {
            if (err == null) {
                this.talentIcon.spriteFrame = sp
            } else {
                console.log(err.message);
            }
        })
        let tbl: TalentEffectTbl = TalentEffectManager.s_instance.getTblByTalentNameAndLv(this.talentName, lv)
        const texts = tbl.buffDes.split("+");
        this.talentDes.string = texts[0];
        this.talentBuffLabel.string = "+" + String(tbl.buffVal);
        let tblNext: TalentEffectTbl = TalentEffectManager.s_instance.getTblByTalentNameAndLv(this.talentName, lv + 1)
        this.pannel.active = !!tblNext

        if (tblNext) {
            this.pointDemand.getComponent(cc.Label).string = String(tblNext.buffCost)
            this.pointDemand.color = (tblNext.buffCost <= remainPoint) ? cc.Color.WHITE : cc.Color.RED
            this.goldDemand.getComponent(cc.Label).string = numToString.s_instance.getNumString(tblNext.CoinCost);
            this.goldDemand.color = (tblNext.CoinCost <= remainMoney) ? cc.Color.WHITE : cc.Color.RED
        } else {
            this.pointDemand.getComponent(cc.Label).string = "N"
            this.goldDemand.getComponent(cc.Label).string = "N"
        }
    }

    onUpgradeBtnClick(event: cc.Event, data?: string) {
        if (!this.talentName) return
        if (TalentEffectManager.s_instance.upgradeTalent(this.talentName)) {
            this.upgradeAnimation.play();
        } else {
            ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_TalentEffect_1_1 + MultilingualAllCode.GameDef.ToastTips_TalentEffect_1_2);
        }
    }
}
