import WishTreeItem from "../../Scripts/Components/UI/WishTree/WishTreeItem";
import EventName from "../../Scripts/Config/EventName";
import GameDef from "../../Scripts/Config/GameDef";
import CollectionManager, { CollectionExp } from "../../Scripts/DataManager/CollectionManager";
import { message } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import { CollectionTbl } from "../../Scripts/tblDataManager/CollectionTbl";
import ArrayTool from "../../Scripts/Utils/ArrayTool";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/WishTreeWindow")
export default class WishTreeWindow extends BaseWindow {

    @property(cc.Label)
    currentCollectionLabel: cc.Label = null;

    @property(cc.Label)
    totalCollectionLabel: cc.Label = null;

    @property(cc.Node)
    ItemContainer: cc.Node = null;

    @property(cc.Prefab)
    CollectionListItem: cc.Prefab = null;

    @property(cc.Node)
    ropeContainer: cc.Node = null;

    @property(cc.Node)
    ropeNode: cc.Node = null;

    @property(cc.Node)
    splitLine: cc.Node = null;

    @property(cc.Node)
    mainContainer: cc.Node = null;

    private ListItemNodePool: cc.NodePool;

    onShown(args?: any[]) {
        this.ListItemNodePool = new cc.NodePool();
        const TotalCount = Object.keys(GTable.getAllCollectionTbl()).length;
        for (let i = 0; i < TotalCount; i++) {
            const node = cc.instantiate(this.CollectionListItem);
            this.ListItemNodePool.put(node);
        }
        this.refresh();
    }

    onHide() {

    }

    @message(EventName.refCollection)
    refresh() {
        if (GameDef.SystemInclude.serverSettlement) {
            this.recycleItems();
            const allTbls: CollectionTbl[] = ArrayTool.ObjectToArray(GTable.getAllCollectionTbl());
            const expDatas = allTbls.sort((a, b) => b.Quality - a.Quality).map(tbl => GModel.collection.getCollectionExp(tbl.id));
            let collected: { id: number, exp: number, lv: number }[] = [];
            let unCollect: { id: number, exp: number, lv: number }[] = [];
            expDatas.forEach(data => {
                if (data.lv === 0 && !GModel.collection.canUpgrade(data.id)) {
                    unCollect.push(data);
                } else {
                    collected.push(data);
                }
            })
            this.currentCollectionLabel.string = collected.length.toString();
            this.totalCollectionLabel.string = '/' + expDatas.length.toString();
            const collectedLayer = Math.floor((collected.length - 1) / 3) + 1;
            const unCollectLayer = Math.floor((unCollect.length - 1) / 3) + 1;
            if (this.ropeContainer.children.length < (collectedLayer + unCollectLayer)) {
                const requireCount = collectedLayer + unCollectLayer - this.ropeContainer.children.length;
                for (let i = 0; i < requireCount; i++) {
                    const node = cc.instantiate(this.ropeNode);
                    this.ropeContainer.addChild(node);
                }
            }
            this.ropeContainer.children.forEach((node, index) => {
                node.y = 160 - GameDef.wishTreeLayout.top - GameDef.wishTreeLayout.height * index + (index < collectedLayer ? 50 : 0);
            })

            this.splitLine.y = -GameDef.wishTreeLayout.top - GameDef.wishTreeLayout.height * collectedLayer + 250;

            this.mainContainer.height = (collectedLayer + unCollectLayer) * GameDef.wishTreeLayout.height + GameDef.wishTreeLayout.top + GameDef.wishTreeLayout.bottom;
            collected.forEach((data, index) => {
                let node = this.ListItemNodePool.get();
                if (!node) {
                    node = cc.instantiate(this.CollectionListItem);
                    console.log("pool need expand");
                }
                node.getComponent(WishTreeItem).init(data.id);
                this.ItemContainer.addChild(node);
                node.y = -GameDef.wishTreeLayout.top - GameDef.wishTreeLayout.height * Math.floor(index / 3) + (index % 3 === 1 ? -2 : 3) + 50;
                node.x = -GameDef.wishTreeLayout.width + GameDef.wishTreeLayout.width * (index % 3);
            })

            unCollect.forEach((data, index) => {
                let node = this.ListItemNodePool.get();
                if (!node) {
                    node = cc.instantiate(this.CollectionListItem);
                    console.log("pool need expand");
                }
                node.getComponent(WishTreeItem).init(data.id);
                this.ItemContainer.addChild(node);
                node.y = -GameDef.wishTreeLayout.top - GameDef.wishTreeLayout.height * (Math.floor(index / 3) + collectedLayer) + (index % 3 === 1 ? -2 : 3);
                node.x = -GameDef.wishTreeLayout.width + GameDef.wishTreeLayout.width * (index % 3);
            })
        } else {
            this.recycleItems();
            const allTbls: CollectionTbl[] = ArrayTool.ObjectToArray(GTable.getAllCollectionTbl());
            const expDatas = allTbls.sort((a, b) => b.Quality - a.Quality).map(tbl => CollectionManager.s_instance.getCollectionExp(tbl.id));
            let collected: CollectionExp[] = [];
            let unCollect: CollectionExp[] = [];
            expDatas.forEach(data => {
                if (data.lv === 0 && !data.canUpgrade()) {
                    unCollect.push(data);
                } else {
                    collected.push(data);
                }
            })
            this.currentCollectionLabel.string = collected.length.toString();
            this.totalCollectionLabel.string = '/' + expDatas.length.toString();
            const collectedLayer = Math.floor((collected.length - 1) / 3) + 1;
            const unCollectLayer = Math.floor((unCollect.length - 1) / 3) + 1;
            if (this.ropeContainer.children.length < (collectedLayer + unCollectLayer)) {
                const requireCount = collectedLayer + unCollectLayer - this.ropeContainer.children.length;
                for (let i = 0; i < requireCount; i++) {
                    const node = cc.instantiate(this.ropeNode);
                    this.ropeContainer.addChild(node);
                }
            }
            this.ropeContainer.children.forEach((node, index) => {
                node.y = 160 - GameDef.wishTreeLayout.top - GameDef.wishTreeLayout.height * index + (index < collectedLayer ? 50 : 0);
            })

            this.splitLine.y = -GameDef.wishTreeLayout.top - GameDef.wishTreeLayout.height * collectedLayer + 250;

            this.mainContainer.height = (collectedLayer + unCollectLayer) * GameDef.wishTreeLayout.height + GameDef.wishTreeLayout.top + GameDef.wishTreeLayout.bottom;
            collected.forEach((data, index) => {
                let node = this.ListItemNodePool.get();
                if (!node) {
                    node = cc.instantiate(this.CollectionListItem);
                    console.log("pool need expand");
                }
                node.getComponent(WishTreeItem).init(data.id);
                this.ItemContainer.addChild(node);
                node.y = -GameDef.wishTreeLayout.top - GameDef.wishTreeLayout.height * Math.floor(index / 3) + (index % 3 === 1 ? -2 : 3) + 50;
                node.x = -GameDef.wishTreeLayout.width + GameDef.wishTreeLayout.width * (index % 3);
            })

            unCollect.forEach((data, index) => {
                let node = this.ListItemNodePool.get();
                if (!node) {
                    node = cc.instantiate(this.CollectionListItem);
                    console.log("pool need expand");
                }
                node.getComponent(WishTreeItem).init(data.id);
                this.ItemContainer.addChild(node);
                node.y = -GameDef.wishTreeLayout.top - GameDef.wishTreeLayout.height * (Math.floor(index / 3) + collectedLayer) + (index % 3 === 1 ? -2 : 3);
                node.x = -GameDef.wishTreeLayout.width + GameDef.wishTreeLayout.width * (index % 3);
            })
        }
    }

    recycleItems() {
        while (this.ItemContainer.children.length > 0) {
            this.ListItemNodePool.put(this.ItemContainer.children[0]);
        }
    }

}

