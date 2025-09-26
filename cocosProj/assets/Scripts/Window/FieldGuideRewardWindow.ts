import LvRewardListItem from "../../Scripts/Components/UI/LvRewardListItem";
import RankRewardListItem from "../../Scripts/Components/UI/RankRewardListItem";
import EventName from "../../Scripts/Config/EventName";
import BanquetManager from "../../Scripts/DataManager/BanquetManager";
import { message } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import GetRewardHelper from "../../Scripts/Helper/GetRewardHelper";
import ScrollOptimizer from "../../Scripts/Utils/ScrollOptimizer";
import GameDataManager from "../DataManager/GameDataManager";
import HeroCollectionManager from "../DataManager/HeroCollectionManager";
import ArrayTool from "../Utils/ArrayTool";
import { EmployeeCollectionLevelRewardTbl } from "../tblDataManager/EmployeeCollectionLevelRewardTbl";
import { EmployeeCollectionTbl } from "../tblDataManager/EmployeeCollectionTbl";
import { EmployeeTbl } from "../tblDataManager/EmployeeTbl";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/FieldGuideRewardWindow ")
export default class FieldGuideRewardWindow extends BaseWindow {
    @property(cc.Prefab) LvRewardItemPrefab: cc.Prefab = null;
    @property(cc.ScrollView) scrollView: cc.ScrollView = null;
    @property(cc.Node) content: cc.Node = null;
    private compListLv: LvRewardListItem[] = [];
    private scrollOptimizer: ScrollOptimizer;
    onShown() {
        this.showLvReward();
    }

    onLvHandlerClick(lv: number) {
        console.log("onLvHandlerClick lv=", lv)
        HeroCollectionManager.s_instance.recvLvReward(lv)
    }

    showLvReward() {
        this.refLvRewardItem();
    }
    @message([EventName.refBanquetLvRewardState])
    refLvRewardItem() {
        let curLv = HeroCollectionManager.s_instance.getLevel()//BanquetManager.s_instance.getBanquetLvInfo().Lv;
        let recved = HeroCollectionManager.s_instance.getLvRewardRecved();

        const employeeTbls: EmployeeCollectionLevelRewardTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllEmployeeCollectionLevelRewardTbl());
        const tbls = employeeTbls
        this.compListLv.forEach((comp) => (comp.node.active = false));
        tbls.forEach((tbl, idx) => {
            if (!this.compListLv[idx]) {
                let nd = cc.instantiate(this.LvRewardItemPrefab);
                nd.parent = this.content;
                this.compListLv[idx] = nd.getComponent(LvRewardListItem);
            }
            this.compListLv[idx].node.active = true;
            let item = GetRewardHelper.getRewardListByList(tbl.reward);
            let state =
                tbl.level <= curLv
                    ? recved.includes(tbl.id)
                        ? "recved"//未领取
                        : "canrecv"//已领取
                    : "canntrecv";//未达成
            this.compListLv[idx].init({
                lv: tbl.level,
                items: item,
                handlerState: state as any,
                str: `Lv.${tbl.level}`,
                cb: this.onLvHandlerClick.bind(this),
            });
        });
        if (!this.scrollOptimizer) {
            this.scrollOptimizer = new ScrollOptimizer(this.scrollView.node);
        }
    }
    onHide() { }
    initOnLoad(): void { }
}
