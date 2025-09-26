import { ManorWareHouseEnum } from "../../aaa/GEnum";
import EventName from "../../Config/EventName";
import ManorManager from "../../DataManager/ManorManager";
import { message } from "../../Framework/Decorator";
import { Dispatcher } from "../../Framework/Events/Dispatcher";
import BaseWindow from "../../Framework/UI/BaseWindow";
import ToastHelper from "../../Helper/ToastHelper";
import WindowHelper from "../../Helper/WindowHelper";
import ArrayTool from "../../Utils/ArrayTool";
import WareHouseItem from "../WareHouseItem";

const { ccclass, property } = cc._decorator;

@ccclass
export default class ManorPrivilegeSwitchWindow extends BaseWindow {

    @property(cc.Node) wareHouseParent: cc.Node = null;
    @property(cc.Prefab) itemPrefab: cc.Prefab = null;
    @property(cc.Node) scrollNode: cc.Node = null;
    @property(cc.Node) ToggleNode: cc.Node = null;
    @property(cc.ScrollView) scroll: cc.ScrollView = null;
    @property(cc.Node) closeArea: cc.Node = null;

    // private canvashight: number = null;
    private data: any = null;
    // private typeEnum: ManorWareHouseEnum = null;
    private curPage: number = -1;
    // private selectMap: { [type: number]: Map<string, boolean> } = {}
    private selectArray: { [type: number]: Array<string> } = {}

    onShown(args?: any[]) {
        console.log("onShown args=", args)
        if (args[0] == "main")
            this.init(2)
        else
            this.init(0)
    }

    onHide() {
    }

    onColeData() {
        ManorManager.s_instance.setSelectArr(this.curPage, [])
        ManorManager.s_instance.saveData()
        this.selectArray[this.curPage] = new Array()
        Dispatcher.dispatchEvent(EventName.HideSelectWareHouseItem)

        Dispatcher.dispatchEvent(EventName.ManorPriviegeShowItemNum, [this.curPage])
    }

    getSelectArray() {
        if (!this.selectArray[this.curPage]) {
            this.selectArray[this.curPage] = new Array()
        }
        return this.selectArray[this.curPage]
    }

    isHave(arr: any, id: string) {
        for (let i = 0; i < arr.length; i++) {
            const element = arr[i];
            if (element == id) {
                return true
            }
        }
        return false
    }

    @message([EventName.ManorPriviegeCheckUpSelect])
    checkUpSelect(id: string, isSwitch: boolean, callback: Function, func: Function, ore) {
        let jian = () => {
            let arr = []
            for (let i = 0; i < this.getSelectArray().length; i++) {
                const element = this.getSelectArray()[i];
                if (element != id) {
                    arr.push(element)
                }
            }
            this.selectArray[this.curPage] = arr
        }

        if (this.getSelectArray().length < 4) {
            if (isSwitch && !this.isHave(this.getSelectArray(), id)) {
                // if (ManorManager.s_instance.getManorValue(Number(id)) > 0) {
                this.getSelectArray().push(id)
                // }
            }
            else if (!isSwitch) {
                jian()
            }
        }
        else {
            if (!isSwitch) {
                jian()
            }
            else {
                func()
            }
        }

        console.log("this.getSelectArray 2=", this.getSelectArray())

        ManorManager.s_instance.setSelectArr(this.curPage, this.getSelectArray())
        ManorManager.s_instance.saveData()

        Dispatcher.dispatchEvent(EventName.ManorPriviegeShowItemNum, [this.curPage])

        console.log("getSelectArr =", ManorManager.s_instance.getSelectArr(this.curPage))
    }

    init(curPage: number) {
        let toggle = null
        this.ToggleNode.children.forEach(m => {
            m.active = false;
        })
        if (curPage == 2) {
            this.curPage = 2;
            toggle = this.ToggleNode.children[3].getComponent(cc.Toggle);
            toggle.isChecked = true;//打开导航
            this.ToggleNode.children[2].active = true;
            this.ToggleNode.children[3].active = true;
        }
        else if (curPage == 0) {
            this.curPage = 0;
            this.ToggleNode.children[0].active = true;
            this.ToggleNode.children[1].active = true;
        }

        toggle = this.ToggleNode.children[curPage].getComponent(cc.Toggle);
        toggle.isChecked = true;
        this.onChangeToggle(toggle, curPage);
    }

    private onChangeToggle(toggle: cc.Toggle, data) {
        var saveData = () => {
            this.selectArray[this.curPage] = new Array()
            var isHave = true
            ManorManager.s_instance.getSelectArr(this.curPage)?.forEach(element => {
                this.getSelectArray()
                if (!ManorManager.s_instance.getManorValue(Number(element))) {
                    isHave = false
                }
                else {
                    this.selectArray[this.curPage].push(element)
                }
                if (!isHave) {
                    ManorManager.s_instance.setSelectArr(this.curPage, this.getSelectArray())
                    ManorManager.s_instance.saveData()
                }
            })
        }
        this.scroll.enabled = true
        this.node.opacity = 255
        let curData = Number(data);
        this.wareHouseParent.removeAllChildren();
        let showBreath = false
        switch (curData) {
            case 0:
                // 种子
                this.data = ArrayTool.ObjectFilter(ManorManager.s_instance.get("seed_petEggsStorage"), (v, k) => {
                    const id = Number(k)
                    return ManorManager.s_instance.getIdByManorWareHouseEnum(id) === ManorWareHouseEnum.SEED
                });
                this.curPage = 0
                break;
            case 1:
                // 宠物蛋
                this.data = ArrayTool.ObjectFilter(ManorManager.s_instance.get("seed_petEggsStorage"), (v, k) => {
                    const id = Number(k)
                    return ManorManager.s_instance.getIdByManorWareHouseEnum(id) === ManorWareHouseEnum.PETEGGS
                });
                this.curPage = 1
                break;
            case 2:
                // 幼苗
                this.data = ArrayTool.ObjectFilter(ManorManager.s_instance.get("seedlings_youngPetStorage"), (v, k) => {
                    const id = Number(k)
                    return ManorManager.s_instance.getIdByManorWareHouseEnum(id) === ManorWareHouseEnum.SEEDLINGS
                });
                this.curPage = 2
                break;
            case 3:
                // 幼崽
                this.data = ArrayTool.ObjectFilter(ManorManager.s_instance.get("seedlings_youngPetStorage"), (v, k) => {
                    const id = Number(k)
                    return ManorManager.s_instance.getIdByManorWareHouseEnum(id) === ManorWareHouseEnum.YOUNG
                });
                this.curPage = 3
                break;
            case 4:
                // 花
                this.data = ManorManager.s_instance.get("flowersStorage");
                break;
            case 5:
                // 宠物
                this.data = ManorManager.s_instance.getPetList();
                break;
            case 6:
                // 庄园道具
                this.data = ManorManager.s_instance.get("manorprops");
                break;
            case 7:
                // 装饰
                this.data = ManorManager.s_instance.getBouquetList();
                break;
        }
        saveData()
        if (showBreath) {
            ManorUI.showAddPlantTip()
        } else {
            ManorUI.hideAddPlantTip()
            Dispatcher.dispatchEvent(EventName.ManorStopBreath)
        }

        this._frameLoad(this._getItemGenerator(), 1)
        Dispatcher.dispatchEvent(EventName.ManorPriviegeShowItemNum, [this.curPage])
    }

    private * _getItemGenerator() {
        // console.log("this._getItemGenerator =", this.data)
        Object.keys(this.data)
            .map(id => Number(id))
            .forEach(id => {
                if (typeof ManorManager.s_instance.getManorValue(id) == "number") {
                    if (ManorManager.s_instance.getManorValue(id) > 0) {
                        this._initItem({ id, count: ManorManager.s_instance.getManorValue(id) });
                    }
                    console.log('1')
                } else {
                    let _fundItem = cc.instantiate(this.itemPrefab);
                    _fundItem.parent = this.wareHouseParent;
                    const e = ManorManager.s_instance.getIdByManorWareHouseEnum(this.data[id].id)
                    if (e === ManorWareHouseEnum.DECORATION) {
                        console.log('2')
                        _fundItem.getComponent(WareHouseItem).initBouquet(this.data[id].uniqueId)
                    } else if (e === ManorWareHouseEnum.MATUREPETS) {
                        console.log('3')
                        _fundItem.getComponent(WareHouseItem).initPet(this.data[id].uniqueId)
                    }
                }
            })
    }

    private _initItem(data: { id: number, count: number }) {
        let _fundItem = cc.instantiate(this.itemPrefab);
        _fundItem.parent = this.wareHouseParent;
        var isShowSelect = false
        for (let i = 0; i < this.getSelectArray().length; i++) {
            const element = this.getSelectArray()[i];
            if (element == data.id.toString()) {
                isShowSelect = true
                break
            }
        }
        // 下方第二个参数是根据配表的id 第一个数字 去生成对于的enum
        _fundItem.getComponent(WareHouseItem).priviletItemInit(data, Number(data.id.toString().charAt(0)), isShowSelect);
        _fundItem.getChildByName("details").active = false
        _fundItem.getChildByName("itemNum").active = true
    }

    scrollEventsCallBack() {
        var viewRect = cc.rect(-this.scrollNode.width / 2, -this.wareHouseParent.y - this.scrollNode.height, this.scrollNode.width, this.scrollNode.height);
        for (let i = 0; i < this.wareHouseParent.children.length; i++) {
            const node = this.wareHouseParent.children[i];
            if (viewRect.intersects(node.getBoundingBox())) {
                node.opacity = 255;
            }
            else {
                node.opacity = 0;
            }
        }
    }
}
