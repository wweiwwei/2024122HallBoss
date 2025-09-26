import WishTreeItem from "../../Scripts/Components/UI/WishTree/WishTreeItem";
import EventName from "../../Scripts/Config/EventName";
import GameDef from "../../Scripts/Config/GameDef";
import CollectionManager from "../../Scripts/DataManager/CollectionManager";
import { message } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/WishTreeDetailWindow")
export default class WishTreeDetailWindow extends BaseWindow {

    @property(cc.Node)
    ItemNode: cc.Node = null;

    @property(cc.Prefab)
    ItemPrefab: cc.Prefab = null;

    @property(cc.Label)
    titleLabel: cc.Label = null;

    @property(cc.Label)
    buffTypeLabel: cc.Label = null;

    @property(cc.Label)
    buffDescriptionLayouts: cc.Label = null;

    @property(cc.Node)
    redDot: cc.Node = null;

    @property(cc.Button)
    upgradeBtn: cc.Button = null;

    @property(cc.Label)
    BtnLabel: cc.Label = null;

    private collectionId: number;
    private Item: WishTreeItem;

    onShown(args?: any[]) {
        this.collectionId = args[0];
        const node = cc.instantiate(this.ItemPrefab);
        this.ItemNode.addChild(node);
        this.Item = node.getComponent(WishTreeItem);
        this.Item.init(this.collectionId);
        this.Item.getComponent(cc.Button).enabled = false;
        this.refresh();
    }

    onHide() {

    }

    @message(EventName.refCollection)
    refresh() {
        const expData = CollectionManager.s_instance.getCollectionExp(this.collectionId);
        const tbl = GTable.getCollectionTblById(this.collectionId);
        this.titleLabel.string = tbl.Name;
        let buffTbl = CollectionManager.s_instance.getCollectionBuffTbl(this.collectionId);
        if (expData.lv < 1) {
            buffTbl = CollectionManager.s_instance.getLevel1CollectionBuffTbl(this.collectionId);
            this.BtnLabel.string = MultilingualAllCode.GameDef.CollectionText.collect;
        } else if (expData.isMaxLv()) {
            this.BtnLabel.string = MultilingualAllCode.GameDef.CollectionText.maxLevel;
        } else {
            this.BtnLabel.string = MultilingualAllCode.GameDef.CollectionText.levelUp;
        }
        if (buffTbl) {
            if (buffTbl.BuffDescription1.length > 0) {
                this.buffDescriptionLayouts.string = LanguageTool.paramAppend(buffTbl.BuffDescription1, [`${Math.round(buffTbl.Buff1[2]) / 100 + "%"}\n`]);
            }

            if (buffTbl.BuffDescription2.length > 0) {
                this.buffDescriptionLayouts.string = LanguageTool.paramAppend(buffTbl.BuffDescription2, [`${Math.round(buffTbl.Buff1[2]) / 100 + "%"}\n`]);
            }

            if (buffTbl.BuffDescription3.length > 0) {
                this.buffDescriptionLayouts.string = LanguageTool.paramAppend(buffTbl.BuffDescription3, [`${Math.round(buffTbl.Buff1[2]) / 100 + "%"}\n`]);;
            }
        }
        const canUpgrade = expData.canUpgrade();
        this.redDot.active = canUpgrade;
        this.upgradeBtn.interactable = canUpgrade;

    }

    onUpgradeBtnClick() {
        if (GameDef.SystemInclude.serverSettlement) {
            GModel.collection.upgradeCollection(this.collectionId)
        } else {
            CollectionManager.s_instance.UpgradeCollection(this.collectionId);
        }
    }
}

