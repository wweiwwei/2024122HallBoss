import KnapsackListItem from "../../../Scripts/Components/UI/Knapsack/KnapsackListItem";
import EventName from "../../../Scripts/Config/EventName";
import GameDataManager from "../../../Scripts/DataManager/GameDataManager";
import { LvMissionDataHelper, MissionState } from "../../../Scripts/DataManager/MissionManager";
import { ItemDataHelper } from "../../../Scripts/DataManager/NewBossOrderManager";
import NewPlayerSevenDayManager from "../../../Scripts/DataManager/NewPlayerSevenDayManager";
import PlayerManager from "../../../Scripts/DataManager/PlayerManager";
import { message } from "../../../Scripts/Framework/Decorator";
import BaseComp from "../../../Scripts/Framework/UI/BaseComp";
import numToString from "../../../Scripts/Utils/numToString";
import WindowName from "../WindowName";

const { ccclass, property } = cc._decorator;

@ccclass
export default class NewPlayerSevenDayMissionItem extends BaseComp {

    @property(cc.Label)
    descLabel: cc.Label = null;

    @property(cc.Label)
    progressLabel: cc.Label = null;

    @property(cc.Node)
    rewardContainer: cc.Node = null;

    @property(cc.Prefab)
    rewardItemPrefab: cc.Prefab = null;

    @property([cc.Node])
    btns: cc.Node[] = [];

    @property(cc.Label)
    priceLabel: cc.Label = null;

    private id: number;
    private inited: boolean = false;

    setData(id: number) {
        this.id = id;
        this.inited = true;
        const tbl = GameDataManager.s_instance.getConfigPool().getNewPlayerSevenDayMissionTblById(id);
        if (tbl.packageId > 0) {
            const chargeTbl = GameDataManager.s_instance.getConfigPool().getChargeTblById(tbl.packageId);
            this.priceLabel.string = chargeTbl.PriceLabel
            this.progressLabel.node.active = false;
        } else {
            this.progressLabel.node.active = true;
        }
        const descData = LvMissionDataHelper.getMissionDescription(tbl);
        this.descLabel.string = LanguageTool.paramAppend(tbl.Description, [
            descData.name,
            numToString.s_instance.getNumString(descData.count),
            numToString.s_instance.getNumString(descData.extra[0])
        ])

        const item = ItemDataHelper.formatItemsFromList(tbl.Reward);
        item.forEach(i => {
            const itemNode = cc.instantiate(this.rewardItemPrefab);
            itemNode.getComponent(KnapsackListItem).init(i.id, i.count);
            this.rewardContainer.addChild(itemNode);
        })
        this.refresh();
    }

    @message(EventName.refNewPlayerSevenDayMission)
    refresh() {
        if (!this.inited) return;
        const tbl = GameDataManager.s_instance.getConfigPool().getNewPlayerSevenDayMissionTblById(this.id);
        this.btns.forEach(b => b.active = false);
        if (tbl.packageId > 0) {
            const hasBuy = NewPlayerSevenDayManager.s_instance.isPackageHasBuy(tbl.id);
            this.btns[ButtonType.BUY].active = !hasBuy;
            this.btns[ButtonType.HAS_GET].active = hasBuy;
        } else {
            const data = NewPlayerSevenDayManager.s_instance.getMissionDataById(this.id);
            const state = LvMissionDataHelper.getState(data);
            if (state === MissionState.FINISH) {
                this.btns[ButtonType.OBTAIN].active = true;
            } else if (state === MissionState.HAVE_GET) {
                this.btns[ButtonType.HAS_GET].active = true;
            } else {
                this.btns[ButtonType.GOTO].active = true;
            }
            this.progressLabel.string = `(${data.progress}/${tbl.Require})`;
        }
    }

    handleGoto() {
        const tbl = GameDataManager.s_instance.getConfigPool().getNewPlayerSevenDayMissionTblById(this.id);
      
        LvMissionDataHelper.goToMission(tbl.DemandType, tbl.TargetId, WindowName.Combine2Window);
    }

    handleObtain() {
        NewPlayerSevenDayManager.s_instance.obtainMissionReward(this.id);
    }

    handleBuy() {
        const tbl = GameDataManager.s_instance.getConfigPool().getNewPlayerSevenDayMissionTblById(this.id);
        PlayerManager.s_instance.chargeDiamond(tbl.packageId);
    }

}

enum ButtonType {
    GOTO = 0,
    OBTAIN = 1,
    HAS_GET = 2,
    BUY = 3,
}