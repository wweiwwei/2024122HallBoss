import ManorManager from "../../Scripts/DataManager/ManorManager";
import { ManorWareHouseEnum } from "../../Scripts/aaa/GEnum";
import WareHouseItem from "./WareHouseItem";
import BaseComp from "../../Scripts/Framework/UI/BaseComp";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import EventName from "../Config/EventName";
import ArrayTool from "../Utils/ArrayTool";
import Global from "../Utils/Global";
import { message } from "../Framework/Decorator";


const { ccclass, property } = cc._decorator;

@ccclass
export default class ManorWareHouse extends BaseComp {
    @property(cc.Node) wareHouseParent: cc.Node = null;
    @property(cc.Prefab) itemPrefab: cc.Prefab = null;
    @property(cc.Node) scrollNode: cc.Node = null;
    @property(cc.Node) ToggleNode: cc.Node = null;
    @property(cc.ScrollView) scroll: cc.ScrollView = null;
    @property(cc.Node) closeArea: cc.Node = null;
    @property(cc.Node) petToAlmightyPetNode: cc.Node = null;

    private canvashight: number = null;
    private data: any = null;
    // private typeEnum: ManorWareHouseEnum = null;
    private curPage: number = 0;

    initOnLoad() {
        this.canvashight = cc.winSize.height;
        this.node.position = cc.v2(0, -this.canvashight - 300);
        this.closeArea.active = false
    }

    init(animType: "0" | "1", pageIndex: number, showOnlyOneTab: boolean) {
        this.onZhuanHuan(null)
        console.log("ManorWareHouse init")
        this.playAnim(null, animType);
        this.curPage = pageIndex;
        let toggle = this.ToggleNode.children[pageIndex].getComponent(cc.Toggle);
        toggle.isChecked = true;
        this.onChangeToggle(toggle, pageIndex);
        if (showOnlyOneTab) {
            // 删掉其他 只留下
            this.ToggleNode.children.forEach(m => {
                m.active = false;
            })
            this.ToggleNode.children[pageIndex].active = true;
        } else {
            this.ToggleNode.children.forEach(m => {
                m.active = true;
            })
        }
    }

    onZhuanHuan(event) {
        this.petToAlmightyPetNode.active = event ? true : false
    }

    playAnim(event, animType) {
        if (Number(animType) != 0) {
            this.closeArea.active = true
            this.node.scaleY = 1;
            let y = -cc.winSize.height / 2 + 300;
            if (this.node.y == y) return;
            // 上拉
            cc.tween(this.node)
                .to(0.2, { scaleY: 1.02, y }, { easing: 'sineInOut' })
                .to(0.1, { scaleY: 0.95, y }, { easing: 'sineInOut' })
                .to(0.1, { scaleY: 1 }, { easing: 'sineInOut' })
                .start();
            Dispatcher.dispatchEvent(EventName.ManorWareHouseOpen)
        } else {
            this.closeArea.active = false
            if (this.node.y == -cc.winSize.height / 2 - 400) return;
            // 下拉
            cc.tween(this.node)
                // .call(() => {
                //     console.log("M:", ManorManager.s_instance.getData());

                // })
                .to(0.1, { scaleY: 1.02 }, { easing: 'sineInOut' })
                .by(0.2, { y: -cc.winSize.height / 2 - 400 }, { easing: 'sineInOut' })
                .start();
            ManorUI.hideAddPlantTip()
            Dispatcher.dispatchEvent(EventName.ManorStopBreath)
            Dispatcher.dispatchEvent(EventName.ManorWareHouseClose)
            if (this.hasShowPet) {
                Global.s_instance.petRedTip = new Set()
            }
        }
    }
    private hasShowPet = false

    @message(EventName.updatePetList)
    updatePetList() {
        this.onChangeToggle(null, "5")
    }

    private onChangeToggle(toggle: cc.Toggle, data) {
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
                break;
            case 1:
                // 宠物蛋
                this.data = ArrayTool.ObjectFilter(ManorManager.s_instance.get("seed_petEggsStorage"), (v, k) => {
                    const id = Number(k)
                    return ManorManager.s_instance.getIdByManorWareHouseEnum(id) === ManorWareHouseEnum.PETEGGS
                });
                break;
            case 2:
                // 幼苗
                this.data = ArrayTool.ObjectFilter(ManorManager.s_instance.get("seedlings_youngPetStorage"), (v, k) => {
                    const id = Number(k)
                    return ManorManager.s_instance.getIdByManorWareHouseEnum(id) === ManorWareHouseEnum.SEEDLINGS
                });
                showBreath = true
                // if (!this.isShow23)
                Dispatcher.dispatchEvent(EventName.ManorShowBreath, [ManorWareHouseEnum.SEEDLINGS])
                break;
            case 3:
                // 幼崽
                this.data = ArrayTool.ObjectFilter(ManorManager.s_instance.get("seedlings_youngPetStorage"), (v, k) => {
                    const id = Number(k)
                    return ManorManager.s_instance.getIdByManorWareHouseEnum(id) === ManorWareHouseEnum.YOUNG
                });
                showBreath = true
                // if (!this.isShow23)
                Dispatcher.dispatchEvent(EventName.ManorShowBreath, [ManorWareHouseEnum.YOUNG])
                break;
            case 4:
                // 花
                this.data = ManorManager.s_instance.get("flowersStorage");
                break;
            case 5:
                // 宠物
                this.data = ManorManager.s_instance.getPetList();
                this.hasShowPet = true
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
        if (showBreath) {
            ManorUI.showAddPlantTip()
        } else {
            ManorUI.hideAddPlantTip()
            Dispatcher.dispatchEvent(EventName.ManorStopBreath)
        }
        // cc.log("test data:", this.data);
        this._frameLoad(this._getItemGenerator(), 1)
    }

    private *_getItemGenerator() {
        // Object.keys(this.data)
        //     .map(id => Number(id))
        //     .forEach(id => { 
        for (const _id in this.data) {
            let id = Number(_id)
            yield this._initItem(id)
        }
        // })
    }

    private _initItem(id) {
        if (typeof ManorManager.s_instance.getManorValue(id) == "number") {
            if (ManorManager.s_instance.getManorValue(id) > 0) {
                let _fundItem = cc.instantiate(this.itemPrefab);
                _fundItem.parent = this.wareHouseParent;
                // 下方第二个参数是根据配表的id 第一个数字 去生成对于的enum
                _fundItem.getComponent(WareHouseItem).init({ id: id, count: ManorManager.s_instance.getManorValue(id) }, Number(id.toString().charAt(0)));
            }
        } else {
            if (!this.data[id].uniqueId || !this.data[id].id)
                return
            let _fundItem = cc.instantiate(this.itemPrefab);
            _fundItem.parent = this.wareHouseParent;
            const e = ManorManager.s_instance.getIdByManorWareHouseEnum(this.data[id].id)
            if (e === ManorWareHouseEnum.DECORATION) {
                _fundItem.getComponent(WareHouseItem).initBouquet(this.data[id].uniqueId)
            } else if (e === ManorWareHouseEnum.MATUREPETS) {
                _fundItem.getComponent(WareHouseItem).initPet(this.data[id].uniqueId)
            }
        }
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
