import EventName from "../../../Config/EventName";
import ExploreManager from "../../../DataManager/ExploreManager";
import FormulaManager, { OrderType } from "../../../DataManager/FormulaManager";
import GameDataManager from "../../../DataManager/GameDataManager";
import PlayerManager from "../../../DataManager/PlayerManager";
import PropertyManager from "../../../DataManager/PropertyManager";
import { CLICKLOCK } from "../../../Framework/Decorator";
import { Dispatcher } from "../../../Framework/Events/Dispatcher";
import BaseComp from "../../../Framework/UI/BaseComp";
import UIListItem from "../../../Framework/UI/UIListItem";
import GetRewardHelper from "../../../Helper/GetRewardHelper";
import ToastHelper from "../../../Helper/ToastHelper";
import WindowHelper from "../../../Helper/WindowHelper";
import { EventTbl } from "../../../tblDataManager/EventTbl";
import { MaterialTbl } from "../../../tblDataManager/MaterialTbl";
import CalculateTool from "../../../Utils/CalculateTool";
import numToString from "../../../Utils/numToString";
const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Comps/UI/NoteItem")
export default class NoteItem extends UIListItem {
    @property(cc.RichText)
    descriptLbl: cc.RichText = null;

    @property([cc.Node])
    btns: cc.Node[] = [];

    @property(cc.Node)
    lineNode: cc.Node = null;

    private tbl: EventTbl = null;
    private index: number = null;

    state: { index: number, eventId: number }
    setState(state: this['state']) {
        let lv = PlayerManager.s_instance.getLevel() + 1;
        this.tbl = GameDataManager.s_instance.getConfigPool().getEventTblById(state.eventId);
        let coin = CalculateTool.eval(this.tbl.CoinReward.replace("lv", lv.toString()));
        this.index = state.index;
        this.descriptLbl.string = LanguageTool.paramAppend(this.tbl.Description, [
            `${"<color=#cc483a>" + numToString.s_instance.getNumString(coin) + "</color>"}`,
            `${"<color=#cc483a>" + numToString.s_instance.getNumString(this.tbl.DiamondReward) + "</color>"}`
        ])
        this.btns[0].active = this.tbl.Tpye == 0 || this.tbl.Tpye == 2 || this.tbl.Tpye === 3;
        this.btns[1].active = !this.btns[0].active;
        this.scheduleOnce(() => {
            if (this.node.height < this.descriptLbl.node.height + 20) {
                this.node.height = this.descriptLbl.node.height + 20;
                this.lineNode.y = -(this.node.height - 5) / 2;
            }
        }, 0)
    }

    init(index: number, eventId: number) {
        let lv = PlayerManager.s_instance.getLevel() + 1;
        this.tbl = GameDataManager.s_instance.getConfigPool().getEventTblById(eventId);
        let coin = CalculateTool.eval(this.tbl.CoinReward.replace("lv", lv.toString()));
        this.index = index;
        this.descriptLbl.string = LanguageTool.paramAppend(this.tbl.Description, [
            `${"<color=#cc483a>" + numToString.s_instance.getNumString(coin) + "</color>"}`,
            `${"<color=#cc483a>" + numToString.s_instance.getNumString(this.tbl.DiamondReward) + "</color>"}`
        ])
        this.btns[0].active = this.tbl.Tpye == 0 || this.tbl.Tpye == 2 || this.tbl.Tpye === 3;
        this.btns[1].active = !this.btns[0].active;
        this.scheduleOnce(() => {
            if (this.node.height < this.descriptLbl.node.height + 20) {
                this.node.height = this.descriptLbl.node.height + 20;
                this.lineNode.y = -(this.node.height - 5) / 2;
            }
        }, 0)
    }
    @CLICKLOCK(0.5, true)
    onGetBtnClicked() {
        if (this.tbl.Tpye == 0) {
            let lv = PlayerManager.s_instance.getLevel() + 1;
            let coin = CalculateTool.eval(this.tbl.CoinReward.replace("lv", lv.toString()));
            if (coin > 0) {
                PlayerManager.s_instance.addMoney(coin);
                ToastHelper.showGoodsReward(0, coin);
            }
            if (this.tbl.DiamondReward) {
                PlayerManager.s_instance.addDiamond(this.tbl.DiamondReward);
                PropertyManager.s_instance.change("exploreDiamond", this.tbl.DiamondReward);
                ToastHelper.showGoodsReward(1, this.tbl.DiamondReward);
            }

            if (this.tbl.MaterialReward.length > 1) {
                for (let i = 0; i < this.tbl.MaterialReward.length; i += 2) {
                    GetRewardHelper.getItemReward(this.tbl.MaterialReward[i], this.tbl.MaterialReward[i + 1])
                }
            }

            ExploreManager.s_instance.finishNote(this.index, this.tbl.id);
            // this.node.active = false;
            Dispatcher.dispatchEvent(EventName.refExploreItemBtn)
        } else if (this.tbl.Tpye == 2 || this.tbl.Tpye == 3) {
            console.log(" noteItem=", this.index)
            WindowHelper.s_instance.openWnd("ExploreMissionNote", null, [this.index, this.tbl, () => {
                let lv = PlayerManager.s_instance.getLevel() + 1;

                let demand = ExploreManager.s_instance.getDemandByEventId(
                    this.index,
                    this.tbl.id
                );
                console.log("demand.demandId =", demand.demandId)
                const tbl2: MaterialTbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(demand.demandId);
                console.log("lv =", lv)
                let tr = parseInt(this.tbl.TrophyReward)
                console.log("tr =", tr)
                if (tr && this.tbl.Demand[0] == 2) {
                    var trophyReward = 0
                    console.log("TrophyReward =", tr)
                    console.log("进行地鼠两倍奖励")
                    var coin1 = 0
                    var orderRatio = 2//2倍地鼠奖励

                    console.log("tbl.id =", tbl2.id)
                    console.log("demand.demandId =", demand.demandId)
                    console.log("FormulaManager.s_instance.getPrice(demand.demandId, OrderType.Hamster) =",
                        FormulaManager.s_instance.getPrice(tbl2.id, OrderType.Hamster))
                    console.log("demand.count =", demand.count)

                    console.log("getTrophyByFormulaId =", PlayerManager.s_instance.getTrophyByFormulaId(tbl2.id, demand.count * orderRatio,
                        OrderType.Hamster
                    ))

                    coin1 = FormulaManager.s_instance.getPrice(tbl2.id, OrderType.Hamster) * demand.count * orderRatio

                    trophyReward = PlayerManager.s_instance.getTrophyByFormulaId(tbl2.id, demand.count * orderRatio, OrderType.Hamster);
                    console.log("coin1 =", coin1)
                    console.log("trophyReward =", trophyReward)
                    PlayerManager.s_instance.addMoney(coin1);
                    PlayerManager.s_instance.addTrophy(trophyReward);
                    ToastHelper.showGoodsReward(0, coin1);
                    ToastHelper.showGoodsReward(2, trophyReward);
                }
                else {
                    let coin = CalculateTool.eval(this.tbl.CoinReward.replace("lv", lv.toString()));
                    if (coin > 0) {
                        PlayerManager.s_instance.addMoney(coin);
                        ToastHelper.showGoodsReward(0, coin);
                    }
                    if (this.tbl.DiamondReward) {
                        PlayerManager.s_instance.addDiamond(this.tbl.DiamondReward);
                        PropertyManager.s_instance.change("exploreDiamond", this.tbl.DiamondReward);
                        ToastHelper.showGoodsReward(1, this.tbl.DiamondReward);
                    }

                    if (this.tbl.MaterialReward.length > 1) {
                        for (let i = 0; i < this.tbl.MaterialReward.length; i += 2) {
                            GetRewardHelper.getItemReward(this.tbl.MaterialReward[i], this.tbl.MaterialReward[i + 1])
                        }
                    }
                }

                ExploreManager.s_instance.finishNote(this.index, this.tbl.id);
                // this.node.active = false;
                Dispatcher.dispatchEvent(EventName.refExploreItemBtn)
            }, () => {
                ExploreManager.s_instance.finishNote(this.index, this.tbl.id);
                Dispatcher.dispatchEvent(EventName.refExploreItemBtn)
                // this.node.active = false
            }]);
        }
    }

    onInterfaceBtnClicked() {

    }
}