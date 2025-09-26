import EventName from "../../../Config/EventName";
import PlayerManager from "../../../DataManager/PlayerManager";
import TalentEffectManager from "../../../DataManager/TalentEffectManager";
import { message } from "../../../Framework/Decorator";
import BaseComp from "../../../Framework/UI/BaseComp";
import TalentListItem from "./TalentListItem";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Comps/Mission/TalentEffectView")
export default class TalentEffectView extends BaseComp {

    @property(cc.Label) remainTicket: cc.Label = null;

    @property(cc.Prefab) talentListItem: cc.Prefab = null;

    @property(cc.Label) tips: cc.Label = null;

    @property(cc.Node) listPannel: cc.Node = null;
    private listNodes: { [name: string]: cc.Node } = {};
    initOnLoad() {
        let talentList: string[] = ["attack", "life"];
        talentList.forEach((name, idx) => {
            this.listNodes[name] = cc.instantiate(this.talentListItem);
            this.listNodes[name].getComponent(TalentListItem).init(name);
            this.listNodes[name].position = cc.v2(370 * idx, 0);
            this.listNodes[name].parent = this.listPannel;
        })
        this.refTalentEffectView()
    }
    onShown(args?: any[]) {
        this.refTalentEffectView()
    }
    @message([EventName.refTalentEffect, EventName.refMission, EventName.refLevel, EventName.refMoney])
    refTalentEffectView() {
        let talentNames = TalentEffectManager.s_instance.getTalentNames();
        talentNames.forEach(name => {
            if (this.listNodes[name]) {
                this.listNodes[name].getComponent(TalentListItem).refTalentListItem();
            }
        })
        let remainPoint = TalentEffectManager.s_instance.getRemainTalentPoint();
        this.remainTicket.string = LanguageTool.paramAppend(MultilingualAllCode.TalentEffectView.text1, [remainPoint.toString()])

        let point = TalentEffectManager.s_instance.getLvAwardPoint(PlayerManager.s_instance.getLevel())
        this.tips.string = LanguageTool.paramAppend(MultilingualAllCode.TalentEffectView.text2, [point.toString()])
    }

    onHide() {

    }
    start() {

    }
}


