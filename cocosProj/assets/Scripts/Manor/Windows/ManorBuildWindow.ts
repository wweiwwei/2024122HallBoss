import ManorManager from "../../../Scripts/DataManager/ManorManager";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../../Scripts/Helper/WindowHelper";
import { PlantUnlockTbl } from "../../../Scripts/tblDataManager/PlantUnlockTbl";
import ArrayTool from "../../../Scripts/Utils/ArrayTool";
import WindowName from "../../Window/WindowName";
import ManorBuildItem from "../ManorBuildItem";

const { ccclass, property } = cc._decorator;

@ccclass
export default class ManorBuildWindow extends BaseWindow {

    @property(cc.Node)
    container: cc.Node = null

    @property(cc.Prefab)
    itemPrefab: cc.Prefab = null

    onShown(args?: [number]) {
        // const page = args && args[0]
        // this.currentPage = page ? page : 0
        this.refresh()
    }

    onHide() {

    }

    popUp(showFunc?: Function) {
        let node = this.node.children[0];
        node.scaleY = 1;
        let y = -cc.winSize.height / 2 - 70
        cc.tween(node)
            .to(0.2, { scaleY: 1.02, y }, { easing: 'sineInOut' })
            .to(0.1, { scaleY: 0.95, y }, { easing: 'sineInOut' })
            .to(0.1, { scaleY: 1 }, { easing: 'sineInOut' })
            .call(showFunc)
            .start();
    }

    popDown(closeFunc: Function) {
        let node = this.node.children[0];
        cc.tween(node)
            .to(0.1, { scaleY: 1.02 }, { easing: 'sineInOut' })
            .by(0.2, { y: -cc.winSize.height / 2 }, { easing: 'sineInOut' })
            .call(closeFunc)
            .call(() => { this.onHide() })
            .start();

    }

    private currentPage: number = 0;
    onToggleEvent(toggle: cc.Toggle, data) {
        const page = Number(data)
        if (this.currentPage === page) return
        this.currentPage = page;
        this.refresh();
    }

    refresh() {
        this.container.removeAllChildren()
        if (this.currentPage === 0) {
            this.showBuilding()
        } else if (this.currentPage === 1) {
            this.showDecoration()
        }
    }

    showBuilding() {
        const tbls: PlantUnlockTbl[] = ArrayTool.ObjectToArray(GTable.getAllPlantUnlockTbl())
        // 种植和养殖地，显示还没被建造的
        const plantTbl = tbls.find(t => t.Type === 1 && ManorManager.s_instance.getBuildingSatate(t.id) !== "hasBuild")
        if (plantTbl) {
            this.addItem(plantTbl.id)
        } else {
            // 全部已建造，随便显示一个
            const tbl = tbls.find(t => t.Type === 1)
            this.addItem(tbl.id)
        }
        const petTbl = tbls.find(t => t.Type === 2 && ManorManager.s_instance.getBuildingSatate(t.id) !== "hasBuild")
        if (petTbl) {
            this.addItem(petTbl.id)
        } else {
            // 全部已建造，随便显示一个
            const tbl = tbls.find(t => t.Type === 2)
            this.addItem(tbl.id)
        }
        // 显示所有建筑
        tbls.filter(t => t.Type === 3).forEach(t => this.addItem(t.id))
    }

    addItem(id: number) {
        const node = cc.instantiate(this.itemPrefab)
        node.getComponent(ManorBuildItem).init(id)
        node.name = `ManorBuildItem${id}`
        this.container.addChild(node)
    }

    showDecoration() {
        const tbls: PlantUnlockTbl[] = ArrayTool.ObjectToArray(GTable.getAllPlantUnlockTbl())
        const decoTbls = tbls.filter(t => t.Type === 4)
        ArrayTool.groupBy(decoTbls, t => t.decorationCode).forEach(arr => {
            const node = cc.instantiate(this.itemPrefab)
            node.parent = this.container
            const comp = node.getComponent(ManorBuildItem)
            // 找出可以建造的，没有的话就找可以购买的
            const tbl = arr.find(t => {
                const state = ManorManager.s_instance.getBuildingSatate(t.id)
                return state === "canBuild"
            }) || arr.find(t => {
                const state = ManorManager.s_instance.getBuildingSatate(t.id)
                return state === "canBuy"
            })
            if (tbl) {
                comp.init(tbl.id)
                // 未解锁的靠后显示
                node.zIndex = ManorManager.s_instance.getBuildingSatate(tbl.id) === "notUnlock" ? 1 : 0
                node.name = `ManorBuildItem${tbl.id}`
            } else {
                // 没有可买或可建造，随便显示一个
                comp.init(arr[0].id)
                // 未解锁的靠后显示
                node.zIndex = ManorManager.s_instance.getBuildingSatate(arr[0].id) === "notUnlock" ? 1 : 0
                node.name = `ManorBuildItem${arr[0].id}`
            }

        })
    }

    close(): void {
        WindowHelper.s_instance.closeWnd(WindowName.ManorBuildWindow)
    }

}
