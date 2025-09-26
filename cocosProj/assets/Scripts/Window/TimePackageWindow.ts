import KnapsackListItem from "../../Scripts/Components/UI/Knapsack/KnapsackListItem";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import { PackConfigHelper } from "../../Scripts/DataManager/Pack/PackManager";
import PlayerManager from "../../Scripts/DataManager/PlayerManager";
import { CLICKLOCK } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import DateTool from "../../Scripts/Utils/DateTool";
import Loader from "../../Scripts/Utils/Loader";

const { ccclass, property, menu } = cc._decorator;

@ccclass
export default class TimePackageWindow extends BaseWindow {

    @property(cc.Node)
    ItemContainer: cc.Node = null;

    @property(cc.Prefab)
    ItemPrefab: cc.Prefab = null;

    @property(cc.Sprite)
    TitleSp: cc.Sprite = null;

    @property(cc.Label)
    remainTimeLabel: cc.Label = null;

    @property(cc.Label)
    priceLabel: cc.Label = null;

    @property(cc.Node)
    ToggleContainer: cc.Node = null;

    @property([cc.Label])
    ToggleLabelList1: cc.Label[] = [];

    @property([cc.Label])
    ToggleLabelList2: cc.Label[] = [];

    private info: { packId: number[], endTime: number, ruleCode: number };
    private index = 0;

    onShown(args?: [{ packId: number[], endTime: number, ruleCode: number }]) {
        this.info = args[0];
        const tbl = PackConfigHelper.s_instance.getPackTblByRuleCode(this.info.ruleCode);
        const layout = this.ItemContainer.getComponent(cc.Layout);
        layout.type = cc.Layout.Type.HORIZONTAL;
        this.schedule(() => {
            this.refTime();
        }, 60)
        this.refTime();
        Loader.loadPackTitleWithPromise(tbl.titleImg).then(img => this.TitleSp.spriteFrame = img);
        this.refDetail(this.info.packId[this.index]);
        if (this.info.packId.length === 1) this.ToggleContainer.active = false;
        this.ToggleContainer.children.forEach((t, i) => {
            t.active = i < this.info.packId.length;
        });
        this.ToggleLabelList1.forEach((label, i) => {
            const id = this.info.packId[i];
            if (id > 0) {
                const tbl = GameDataManager.s_instance.getConfigPool().getChargeTblById(id);
                label.string = tbl.PriceLabel
            }
        })
        this.ToggleLabelList2.forEach((label, i) => {
            const id = this.info.packId[i];
            if (id > 0) {
                const tbl = GameDataManager.s_instance.getConfigPool().getChargeTblById(id);
                label.string = tbl.PriceLabel
            }
        })
    }

    onToggle(e, data) {
        this.index = Number(data);
        this.refDetail(this.info.packId[this.index]);
    }

    private refDetail(id: number) {
        const tbl = GameDataManager.s_instance.getConfigPool().getChargeTblById(id);
        this.priceLabel.string = tbl.PriceLabel;
        this.ItemContainer.removeAllChildren();
        const setReward = (id: number, count: number) => {
            const node = cc.instantiate(this.ItemPrefab);
            node.getComponent(KnapsackListItem).init(id, count);
            this.ItemContainer.addChild(node);
        }
        if (tbl.Coin > 0) {
            setReward(0, tbl.Coin);
        }
        if (tbl.Diamond > 0) {
            setReward(1, tbl.Diamond);
        }
        if (tbl.Material.length >= 2) {
            for (let i = 0; i < tbl.Material.length; i += 2) {
                setReward(tbl.Material[i], tbl.Material[i + 1]);
            }
        }
    }

    refTime() {
        if (this.info.endTime === -1) {
            this.remainTimeLabel.string = MultilingualAllCode.Global.common_tip.unlimitTime;
        } else {
            const now = GameDataManager.s_instance.getPerformTime();
            if (this.info.endTime - now < 0) this.node.active = false;
            this.remainTimeLabel.string = DateTool.formatToDDHHMM(this.info.endTime - now);
        }
    }

    onHide() {

    }

    @CLICKLOCK(3)
    getRewardClicked() {
        PlayerManager.s_instance.chargeDiamond(this.info.packId[this.index]);
    }
}
