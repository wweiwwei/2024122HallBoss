import Toast from "../../Components/UI/Toast";
import EventName from "../../Config/EventName";
import CatVendorMandager from "../../DataManager/CatVendorMandager";
import GameDataManager from "../../DataManager/GameDataManager";
import KnapsackManager from "../../DataManager/KnapsackManager";
import PlayerManager from "../../DataManager/PlayerManager";
import { Item } from "../../Entity/Item";
import { Dispatcher } from "../../Framework/Events/Dispatcher";
import GetRewardHelper from "../../Helper/GetRewardHelper";
import ToastHelper from "../../Helper/ToastHelper";
import WindowHelper from "../../Helper/WindowHelper";
import { CatVendorAwardTbl } from "../../tblDataManager/CatVendorAwardTbl";
import ArrayTool from "../../Utils/ArrayTool";
import DateTool from "../../Utils/DateTool";
import numToString from "../../Utils/numToString";
import CatVendorItem from "./CatVendorItem";

const { ccclass, property } = cc._decorator;

@ccclass
export default class CatVendorAward extends cc.Component {
    @property(cc.Node) content: cc.Node = null; // 组节点
    @property(cc.Prefab) awardPrefab: cc.Prefab = null;
    @property(cc.Label) CatVendorLabel: cc.Label = null;
    @property(cc.Label) timeLabel: cc.Label = null;
    @property(cc.Node) CatVendorBtn: cc.Node = null; // 组节点
    @property(cc.Node) CatVendorTenBtn: cc.Node = null; // 组节点

    @property(cc.Node) endShowNode: cc.Node = null; // 组节点

    private isInit: boolean = false;
    private catvendorAwardTbls: CatVendorAwardTbl[] = [];
    init() {
        console.log("CatVendorAward init")
        /** 1、计算当前有几个组=(物品奖励/4) 
         * 2、实例化每个组并存储当前index
         */
        if (!this.isInit) {
            this.catvendorAwardTbls = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllCatVendorAwardTbl());
            let groupCount = this.catvendorAwardTbls.length / 3;
            for (let i = 0; i < groupCount; i++) {
                // 生成组
                let _group = cc.instantiate(this.awardPrefab);
                _group.parent = this.content;
                _group.getComponent(CatVendorItem).init(i);
            }
            this.isInit = true;
        }
        this.updateUi();
    }

    updateUi() {
        // this.CatVendorLabel.string = numToString.s_instance.getNumString(KnapsackManager.s_instance.getGoodsById(CatVendorMandager.s_instance.getConfig().commonItemId));
        this.timeLabel.string = `${DateTool.formatToDDHHMM(CatVendorMandager.s_instance.getConfig().EndTime - GameDataManager.s_instance.getDateNow())}`;
        let catVendorCount = KnapsackManager.s_instance.getGoodsById(CatVendorMandager.s_instance.getConfig().commonItemId);
        console.log("updateUi catVendorCount =", catVendorCount)
        this.CatVendorBtn.getComponent(cc.Button).interactable = catVendorCount >= 1;
        this.CatVendorBtn.getComponent(cc.Button).enableAutoGrayEffect = catVendorCount < 1;
        this.CatVendorTenBtn.getComponent(cc.Button).interactable = catVendorCount >= 10;
        this.CatVendorTenBtn.getComponent(cc.Button).enableAutoGrayEffect = catVendorCount < 10;

        // let arr: CatVendorAwardTbl[] = [];
        let weight: number[] = [];
        var count = 0//剩余物品数量
        for (let i = 0; i < this.catvendorAwardTbls.length; i++) {
            const _item = this.catvendorAwardTbls[i];
            if (CatVendorMandager.s_instance.getAwardCount(_item.id) < this.catvendorAwardTbls[i].count) {
                // arr.push(_item);
                weight.push(_item.weight);
                count += _item.count
            }
        }
        if (count < 10) {
            console.log("小于10次制灰")
            this.CatVendorTenBtn.getComponent(cc.Button).interactable = false
            this.CatVendorTenBtn.getComponent(cc.Button).enableAutoGrayEffect = true

            if (count == 0) {
                this.CatVendorBtn.getComponent(cc.Button).interactable = false
                this.CatVendorBtn.getComponent(cc.Button).enableAutoGrayEffect = true

                this.endShowNode.getComponent(cc.Label).string = MultilingualAllCode.CatVendorMandager.text2;
                this.endShowNode.active = true;
            }
        }
    }

    buyCatVendorClick(evnet, cut) {
        let count = Number(cut)
        let catVendorCount = KnapsackManager.s_instance.getGoodsById(CatVendorMandager.s_instance.getConfig().commonItemId);
        console.log("buyCatVendorClick catVendorCount =", catVendorCount)
        let countRount = Math.floor(count);
        console.log(" countRount =", countRount, "  count =", count)
        if (countRount !== count) {
            console.warn("取整不正常");
        }
        if (catVendorCount >= cut) {
            let cost = new Item(CatVendorMandager.s_instance.getConfig().commonItemId, count);
            console.log("cost =", cost)
            console.log("[cost] =", [cost])
            Item.subItem([cost])
            let _weightReturnAwardTbls: CatVendorAwardTbl[] = [];
            for (let i = 0; i < count / 5; i++) {
                _weightReturnAwardTbls.push(this.weightReturnAward());
            }

            if (_weightReturnAwardTbls.length == 0) {
                console.log("活动结束")
                this.endShowNode.getComponent(cc.Label).string = MultilingualAllCode.CatVendorMandager.text2;
                this.endShowNode.active = true;
                ToastHelper.showToast(MultilingualAllCode.CatVendorMandager.text3);
                return;
            }

            let awards = [];
            for (let i = 0; i < _weightReturnAwardTbls.length; i++) {
                let _award = _weightReturnAwardTbls[i].award;
                for (let j = 0; j < _award.length; j++) {
                    awards.push(_award[j]);
                }
            }

            let items = GetRewardHelper.getRewardListByList(awards).map((item) => {
                if (item.id == 0) {
                    item.count *= PlayerManager.s_instance.getLevel();
                }
                return item
            });

            WindowHelper.s_instance.openWnd("Congratulation", () => {

            }, [{ reward: items, skipCombine: true }]);
            Dispatcher.dispatchEvent(EventName.CatVendorGoodStorage);
            this.updateUi();
        }
        else if (catVendorCount < cut) {
            ToastHelper.showTip(MultilingualAllCode.CatVendorMandager.catCoinLack)
        }
    }

    weightReturnAward(): CatVendorAwardTbl {
        let arr: CatVendorAwardTbl[] = [];
        let weight: number[] = [];
        var count = 0//剩余物品数量
        // console.log("this.catvendorAwardTbls =", this.catvendorAwardTbls)
        for (let i = 0; i < this.catvendorAwardTbls.length; i++) {
            const _item = this.catvendorAwardTbls[i];
            if (CatVendorMandager.s_instance.getAwardCount(_item.id) < this.catvendorAwardTbls[i].count) {
                arr.push(_item);
                weight.push(_item.weight);
                count += _item.count
            }
        }
        if (count < 10) {
            this.CatVendorTenBtn.getComponent(cc.Button).interactable = false
            this.CatVendorTenBtn.getComponent(cc.Button).enableAutoGrayEffect = false
        }
        // console.log("arr =", arr)
        // console.log("weight =", weight)
        let catvendorAwardTbl = ArrayTool.randomByWeight(arr, weight);
        // 当前id+1
        CatVendorMandager.s_instance.setAwardCount(catvendorAwardTbl.id, 1);
        return catvendorAwardTbl;
    }

}
