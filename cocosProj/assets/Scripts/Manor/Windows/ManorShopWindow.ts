import { ManorWareHouseEnum } from "../../../Scripts/aaa/GEnum"
import EventName from "../../../Scripts/Config/EventName"
import GameDataManager from "../../../Scripts/DataManager/GameDataManager"
import ManorManager from "../../../Scripts/DataManager/ManorManager"
import { Item } from "../../../Scripts/Entity/Item"
import { message } from "../../../Scripts/Framework/Decorator"
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow"
import DateTool from "../../../Scripts/Utils/DateTool"
import Loader from "../../../Scripts/Utils/Loader"
import numToString from "../../../Scripts/Utils/numToString"
import ManorShopListItem from "../ManorShopListItem"

interface BaseShopWindowData {
    /** 货币id，从右到左，最大支持三种 */
    currencyId: number[]
    /** 需要初始化的物体id */
    idList: number[]
    /** 是否显示该tab */
    isShowTab: boolean
}

// 添加数据类之后需要修改
// ManorShopWindow的dataMap
// ManorShopItemData的init方法中的switch分支（可能需要添加新的Item对象数据类）

class ManorShopPlantData implements BaseShopWindowData {
    currencyId: number[] = [30079, 1, 0]
    get idList(): number[] {
        return Object.keys(GTable.getAllManorShopTbl())
            .map(k => Number(k))
            .filter(id => {
                const tbl = GTable.getManorShopTblById(id)
                return ManorManager.s_instance.getIdByManorWareHouseEnum(tbl.item[0]) === ManorWareHouseEnum.SEED
            })
    }
    get isShowTab(): boolean { return true }
}

class ManorShopPetData implements BaseShopWindowData {
    currencyId: number[] = [30079, 1, 0]
    get idList(): number[] {
        return Object.keys(GTable.getAllManorShopTbl())
            .map(k => Number(k))
            .filter(id => {
                const tbl = GTable.getManorShopTblById(id)
                return ManorManager.s_instance.getIdByManorWareHouseEnum(tbl.item[0]) === ManorWareHouseEnum.PETEGGS
            })
    }
    get isShowTab(): boolean { return true }
}

const { ccclass, property } = cc._decorator;

@ccclass
export default class ManorShopWindow extends BaseWindow {

    @property(cc.Label) refreshTimeLbl: cc.Label = null;
    @property(cc.Prefab) itemPrefab: cc.Prefab = null;
    @property(cc.Node) contentNode: cc.Node = null;
    @property(cc.Node) shelvesNode: cc.Node = null
    @property(cc.Node) shelveContainer: cc.Node = null
    @property([cc.Node]) currencyNode: cc.Node[] = []
    @property(cc.Node) toggleNode: cc.Node = null

    // 数据与ui分离，每个tab有一个data类
    private dataMap: Map<number, BaseShopWindowData> = new Map(
        [
            [0, new ManorShopPlantData()],
            [1, new ManorShopPetData()],
        ]
    )

    private curData: BaseShopWindowData = null

    private page = 0

    onShown(args?: any[]) {
        this.schedule(this.refreshTime, 1)
        this.toggleNode.children.forEach((node, index) => {
            const data = this.dataMap.get(index)
            node.active = data.isShowTab
        })
        this.refresh()
    }

    onToggle(e, data) {
        const page = Number(data)
        if (page === this.page) return
        this.page = page
        this.refresh()
    }

    refreshTime() {
        const now = GameDataManager.s_instance.getPerformTime()
        const remain = DateTool.getTodayRemainTime(now)
        this.refreshTimeLbl.string = DateTool.formatMillisecondTohhmmss(remain)
    }

    onHide() {

    }

    refresh() {
        const data = this.dataMap.get(this.page)
        this.curData = data
        this.contentNode.removeAllChildren()
        this.refreshShelve()
        this.refreshCurrency()
        // 创建物体
        data.idList.forEach(id => {
            const node = cc.instantiate(this.itemPrefab)
            node.getComponent(ManorShopListItem).init(id, this.page)
            this.contentNode.addChild(node)
        })
    }

    refreshShelve() {
        // 货架
        const needShelve = Math.ceil(this.curData.idList.length / 3)
        if (this.shelveContainer.children.length < needShelve) {
            const c = needShelve - this.shelveContainer.children.length
            for (let i = 0; i < c; i++) {
                const node = cc.instantiate(this.shelvesNode)
                console.log("create")
                this.shelveContainer.addChild(node)
            }
        }
        this.shelveContainer.children.forEach((node, index) => node.active = index < needShelve)
    }

    @message([EventName.refStorage, EventName.refMoney, EventName.refDimaond])
    refreshCurrency() {
        // 货币显示
        this.currencyNode.forEach((node, index) => {
            const show = index < this.curData.currencyId.length
            node.active = show
            if (show) {
                const id = this.curData.currencyId[index]
                const storage = Item.getStorage(id)
                if (id === 0) {
                    node.getChildByName("txt").getComponent(cc.Label).string = numToString.s_instance.getNumString(storage)
                } else {
                    node.getChildByName("txt").getComponent(cc.Label).string = storage.toString()
                }
                Loader.loadCommonImgWithPromise(id).then(img => {
                    node.getChildByName("icon").getComponent(cc.Sprite).spriteFrame = img
                })
            }
        })
    }

}
