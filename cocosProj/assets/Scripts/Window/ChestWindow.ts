import KnapsackListItem from "../../Scripts/Components/UI/Knapsack/KnapsackListItem";
import ChestInBag from "../../Scripts/Components/UI/TreasureChest/ChestInBag";
import EventName from "../../Scripts/Config/EventName";
import GameDef from "../../Scripts/Config/GameDef";
import { ItemDataHelper } from "../../Scripts/DataManager/NewBossOrderManager";
import PlayerManager from "../../Scripts/DataManager/PlayerManager";
import TreasureChestManager from "../../Scripts/DataManager/TreasureChestManager";
import { message, CLICKLOCK } from "../../Scripts/Framework/Decorator";
import { Dispatcher } from "../../Scripts/Framework/Events/Dispatcher";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import GetRewardHelper from "../../Scripts/Helper/GetRewardHelper";
import { TreasureChestPointTbl } from "../../Scripts/tblDataManager/TreasureChestPointTbl";
import ArrayTool from "../../Scripts/Utils/ArrayTool";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/ChestWindow")
export default class ChestWindow extends BaseWindow {

    @property(cc.Node) ChestContainer: cc.Node = null; // 宝箱容器
    @property(cc.Prefab) ChestPrefab: cc.Prefab = null; // 宝箱预制体
    @property(cc.Node) BlockNode: cc.Node = null; // 无宝箱时显示的节点
    @property(cc.ProgressBar) pointProgress: cc.ProgressBar = null; // 分数进度条
    @property(cc.Node) pointRewardItemContainer: cc.Node = null; // 分数奖励容器
    @property(cc.Prefab) itemPrefab: cc.Prefab = null; // 奖励物品预制体
    @property(cc.Label) remainPointLabel: cc.Label = null; // 还差多少积分Label
    @property(cc.Label) pointRewardNameLabel: cc.Label = null; // 奖励物品名称Label
    @property(cc.Label) progressLabel: cc.Label = null; // 分数进度条上的Label
    @property(cc.Node) pointRewardHasGet: cc.Node = null; // 分数奖励已领取标志
    @property(cc.Label) openChestCountLabel: cc.Label = null; // 打开宝箱按钮上的Label
    @property(cc.Node) openChestContainer: cc.Node = null; // 待开启宝箱容器
    @property(cc.Node) chestToOpenNode: cc.Node = null; // 待开启节点，无宝箱时屏蔽
    @property(cc.Label) chestToOpenName: cc.Label = null; // 待开启宝箱名称
    @property(cc.Label) rewardDesc: cc.Label = null; // 奖励描述
    @property(cc.Node) pointRewardDescContainer: cc.Node = null; // 宝箱分数奖励的文本容器
    @property(cc.Node) redTip: cc.Node = null; // 宝箱分数奖励红点

    private ChestToOpen: ChestInBag;

    onShown(args?: any[]) {
        if (GameDef.SystemInclude.serverSettlement) {
            const node = cc.instantiate(this.ChestPrefab);
            this.ChestToOpen = node.getComponent(ChestInBag);
            this.openChestContainer.addChild(node);
            this.refChest();
            this.refChestPointReward();
            this.refChestPoint();
            Dispatcher.dispatchEvent(EventName.refChest);
        } else {
            const node = cc.instantiate(this.ChestPrefab);
            this.ChestToOpen = node.getComponent(ChestInBag);
            this.openChestContainer.addChild(node);
            this.refChest();
            this.refChestPointReward();
            this.refChestPoint();
            TreasureChestManager.s_instance.addOpenCount()
            Dispatcher.dispatchEvent(EventName.refChest);
        }
    }

    onHide() {

    }

    protected update(dt: number): void {
        if (this.pointRewardDescContainer.width > 540) {
            this.pointRewardDescContainer.scale = 540 / this.pointRewardDescContainer.width;
        } else {
            this.pointRewardDescContainer.scale = 1;
        }
    }

    @message(EventName.refChestPoint)
    refChestPoint() {
        if (GameDef.SystemInclude.serverSettlement) {
            const curTbl: TreasureChestPointTbl = this.getCurChestPointTbl()
            const item = ItemDataHelper.formatItemsFromList(curTbl.reward);
            const curPoint = GModel.treasureChest.data.chestPoint;
            this.pointProgress.progress = curPoint / curTbl.point;
            this.pointRewardNameLabel.string = item.map(i => GetRewardHelper.GetItemName(i.id)).join("gkey_5135");
            this.progressLabel.string = `${curPoint}/${curTbl.point}`;
            const remainPoint = curTbl.point - curPoint;
            if (remainPoint > 0) {
                this.remainPointLabel.string = remainPoint.toString();
            } else {
                this.remainPointLabel.string = "0";
            }
            this.pointRewardHasGet.active = GModel.treasureChest.data.hasGetPointReward === curTbl.id;
            this.redTip.active = GModel.treasureChest.data.hasGetPointReward !== curTbl.id && remainPoint <= 0
        } else {
            const tbls: TreasureChestPointTbl[] = ArrayTool.ObjectToArray(GTable.getAllTreasureChestPointTbl());
            tbls.sort((a, b) => a.point - b.point)
            let curTbl: TreasureChestPointTbl = TreasureChestManager.s_instance.getCurChestPointTbl();
            const item = ItemDataHelper.formatItemsFromList(curTbl.reward);
            const curPoint = TreasureChestManager.s_instance.getChestPoint();
            this.pointProgress.progress = curPoint / curTbl.point;
            this.pointRewardNameLabel.string = item.map(i => GetRewardHelper.GetItemName(i.id)).join(LanguageTool.setLabelString("gkey_5135"));
            this.progressLabel.string = `${curPoint}/${curTbl.point}`;
            const remainPoint = curTbl.point - curPoint;
            if (remainPoint > 0) {
                this.remainPointLabel.string = remainPoint.toString();
            } else {
                this.remainPointLabel.string = "0";
            }
            this.pointRewardHasGet.active = false;
            this.redTip.active = remainPoint <= 0
        }
    }

    private getCurChestPointTbl(): TreasureChestPointTbl {
        return TreasureChestManager.s_instance.getCurChestPointTbl()
    }

    @message(EventName.refChestPointReward)
    refChestPointReward() {
        if (GameDef.SystemInclude.serverSettlement) {
            // 因为更新奖励会重新创建节点，所以单独分出一个方法来，避免频繁销毁创建UI显得不自然
            const curTbl = this.getCurChestPointTbl();
            // 奖励金币需要加上等级系数
            const item = ItemDataHelper.formatItemsFromList(curTbl.reward).map(i => {
                if (i.id === 0) {
                    return { id: 0, count: i.count * GModel.mission.level };
                } else {
                    return i;
                }
            });
            this.pointRewardItemContainer.removeAllChildren();
            item.forEach(i => {
                const itemNode = cc.instantiate(this.itemPrefab);
                itemNode.getComponent(KnapsackListItem).init(i.id, i.count);
                this.pointRewardItemContainer.addChild(itemNode);
                itemNode.getComponent(cc.Button).enabled = false;
            })
            this.refChestPoint();
        } else {
            // 因为更新奖励会重新创建节点，所以单独分出一个方法来，避免频繁销毁创建UI显得不自然
            const curTbl = this.getCurChestPointTbl();
            // 奖励金币需要加上等级系数
            const item = ItemDataHelper.formatItemsFromList(curTbl.reward).map(i => {
                if (i.id === 0) {
                    return { id: 0, count: i.count * PlayerManager.s_instance.getLevel() };
                } else {
                    return i;
                }
            });
            this.pointRewardItemContainer.removeAllChildren();
            item.forEach(i => {
                const itemNode = cc.instantiate(this.itemPrefab);
                itemNode.getComponent(KnapsackListItem).init(i.id, i.count);
                this.pointRewardItemContainer.addChild(itemNode);
                itemNode.getComponent(cc.Button).enabled = false;
            })
            this.refChestPoint();
        }
    }

    @CLICKLOCK(0.5)
    onPointRewardClick() {
        if (GameDef.SystemInclude.serverSettlement) {
            GModel.treasureChest.obtainChestPointReward();
        } else {
            TreasureChestManager.s_instance.obtainChestPointReward();
        }
    }

    @message(EventName.refChest)
    refChest() {
        // 刷新宝箱
        this.ChestContainer.removeAllChildren();
        const storage = GameDef.SystemInclude.serverSettlement ? GModel.treasureChest.allTreasureChest : TreasureChestManager.s_instance.getChestStorage();
        const keys = Object.keys(storage).map(key => Number(key));
        // 处理没有宝箱的情况
        let totalCount = 0;
        keys.forEach(id => {
            const count = storage[id];
            if (count > 0) {
                const node = cc.instantiate(this.ChestPrefab);
                node.getComponent(ChestInBag).init(id, count);
                this.ChestContainer.addChild(node);
                const tbl = GTable.getTreasureChestTblById(id);
                node.zIndex = -tbl.Quality * 100 + tbl.id % 100;
                node.on(cc.Node.EventType.TOUCH_END, () => {
                    this.handleChestClick(id);
                })
                totalCount += count
            }
        })

        this.BlockNode.active = totalCount <= 0;
        this.chestToOpenNode.active = totalCount > 0;
        this.ChestContainer.active = totalCount > 0;
        if (totalCount <= 0) {
            this.handleChestClick(-1);
        } else if (totalCount > 0 && this.currentChosenChestId < 0) {
            const available = keys.filter(id => storage[id] > 0);
            this.handleChestClick(available[0]);
        }
        this.refChestToOpen();
    }

    private currentChosenChestId: number = -1;

    private handleChestClick(id: number) {
        this.currentChosenChestId = id;
        this.refChestToOpen();
    }

    refChestToOpen() {
        if (this.currentChosenChestId < 0) return;
        const storage = GameDef.SystemInclude.serverSettlement ? GModel.treasureChest.allTreasureChest : TreasureChestManager.s_instance.getChestStorage();
        const count = storage[this.currentChosenChestId];
        this.ChestToOpen.init(this.currentChosenChestId, count);
        const toOpenCount = count > 10 ? 10 : count;
        this.openChestCountLabel.string = LanguageTool.paramAppend(MultilingualAllCode.ChestWindow.text1, [toOpenCount.toString()]);
        const tbl = GTable.getTreasureChestTblById(this.currentChosenChestId);
        this.chestToOpenName.string = tbl.Name;
        this.rewardDesc.string = tbl.RewardText.join("\n");
    }

    @CLICKLOCK(0.5)
    handleOpen() {
        if (GameDef.SystemInclude.serverSettlement) {
            GModel.treasureChest.openChest(this.currentChosenChestId)
        } else {
            TreasureChestManager.s_instance.openChest(this.currentChosenChestId);
        }
    }
}
