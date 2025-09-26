import KnapsackListItem from "../../Scripts/Components/UI/Knapsack/KnapsackListItem";
import EventName from "../../Scripts/Config/EventName";
import GodManager from "../../Scripts/DataManager/GodManager";
import KnapsackManager from "../../Scripts/DataManager/KnapsackManager";
import { ItemDataHelper } from "../../Scripts/DataManager/NewBossOrderManager";
import PlayerManager from "../../Scripts/DataManager/PlayerManager";
import { CLICKLOCK } from "../../Scripts/Framework/Decorator";
import { Dispatcher } from "../../Scripts/Framework/Events/Dispatcher";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import BuffHelper from "../../Scripts/Helper/BuffHelper";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import { StatueItemTbl } from "../../Scripts/tblDataManager/StatueItemTbl";
import Loader from "../../Scripts/Utils/Loader";
import numToString from "../../Scripts/Utils/numToString";
import ProbabilityTool from "../../Scripts/Utils/ProbabilityTool";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/CreateGodWindow")
export default class CreateGodWindow extends BaseWindow {
    @property(cc.Label) propName: cc.Label = null;
    @property(cc.Label) functionName: cc.Label = null;
    @property(cc.Sprite) iconSp: cc.Sprite = null;
    @property(cc.Label) luckyName: cc.Label = null;
    @property(cc.Label) introduce: cc.Label = null;
    @property(cc.Label) costCionLabel: cc.Label = null;
    @property(cc.Node) levelBtn: cc.Node = null;
    @property(cc.Material) material: cc.Material[] = []; // 材质

    @property(cc.Prefab) KnapsackListItem: cc.Prefab = null;
    @property(cc.Node) KnapsackParent: cc.Node = null;

    private statueItemTbl: StatueItemTbl = null;

    private isTrueCoin: boolean = false; // 是否有足够的金币
    private isTrueMat: boolean = false; // 是否有足够的材料

    onShown(args?: any[]) {
        this.statueItemTbl = args[0];
        this.showUi();
    }

    onHide() {

    }

    showUi() {
        this.propName.string = this.statueItemTbl.Name;
        this.luckyName.string = this.statueItemTbl.Name;
        this.functionName.string = this.statueItemTbl.BuffDescription +
            (this.statueItemTbl.ValueType == 0 ? `+${this.statueItemTbl.BuffValue[0]}` : `+${this.statueItemTbl.BuffValue[0] / 100}%`);
        this.introduce.string = this.statueItemTbl.Products;
        const coinRequire = Math.round(this.statueItemTbl.makeRequireCoin * BuffHelper.getLuckyCoinReduceBuff());
        this.costCionLabel.string = numToString.s_instance.getNumString(coinRequire);
        if (coinRequire == 0) this.costCionLabel.node.parent.active = false;

        Loader.loadGodImg(this.statueItemTbl.Img, (img: cc.SpriteFrame) => {
            this.iconSp.spriteFrame = img;
        }, () => { });

        this.isTrueMat = true;
        if (this.statueItemTbl.makeRequireItems.length >= 2) {
            this.KnapsackParent.removeAllChildren();
            const itemRequire = ItemDataHelper.formatItemsFromList(this.statueItemTbl.makeRequireItems);
            itemRequire.map(data => {
                data.count = Math.round(data.count * BuffHelper.getLuckyItemReduceBuff());
                return data;
            }).forEach(data => {
                const _KnapsackListItem = cc.instantiate(this.KnapsackListItem);
                _KnapsackListItem.parent = this.KnapsackParent;
                if (KnapsackManager.s_instance.getGoodsById(data.id) < data.count) {
                    this.isTrueMat = false;
                    _KnapsackListItem.getComponent(KnapsackListItem).init(data.id, data.count, true, true);
                } else {
                    _KnapsackListItem.getComponent(KnapsackListItem).init(data.id, data.count);
                }
            })
        }

        if (coinRequire <= PlayerManager.s_instance.getMoney()) {
            this.isTrueCoin = true;
            this.costCionLabel.node.color = cc.Color.WHITE;
        } else {
            this.isTrueCoin = false;
            this.costCionLabel.node.color = new cc.Color().fromHEX("#ED5D5D");
        }

        if (this.isTrueCoin && this.isTrueMat) {
            // 材质替换
            this.levelBtn.getComponent(cc.Sprite).setMaterial(0, this.material[0]);
        } else {
            // 材质替换
            this.levelBtn.getComponent(cc.Sprite).setMaterial(0, this.material[1]);
        }

    }

    // 升级监听
    @CLICKLOCK(1, false)
    levelOnClick() {
        if (!this.isTrueCoin) return ToastHelper.showToast(MultilingualAllCode.GameDef.GodStrings.tips_6);
        if (!this.isTrueMat) return ToastHelper.showToast(MultilingualAllCode.GameDef.GodStrings.tips_5);
        let rewardRank = 1;
        if (ProbabilityTool.isHappend(BuffHelper.getRank2LuckyItemBuff())) {
            rewardRank = 2;
        }
        GodManager.s_instance.addStatueData(this.statueItemTbl.id, rewardRank);
        // 扣钱
        const coinRequire = Math.round(this.statueItemTbl.makeRequireCoin * BuffHelper.getLuckyCoinReduceBuff());
        PlayerManager.s_instance.subMoney(coinRequire);
        // 扣材料
        ItemDataHelper.formatItemsFromList(this.statueItemTbl.makeRequireItems).map(data => {
            data.count = Math.round(data.count * BuffHelper.getLuckyItemReduceBuff());
            return data;
        }).forEach(data => {
            KnapsackManager.s_instance.subGoods(data.id, data.count);
        })
        Dispatcher.dispatchEvent(EventName.BatchUpGodWindowUi);
        ToastHelper.showGoodsReward(this.statueItemTbl.id, 1, false, rewardRank);
        this.showUi();
    }

}

