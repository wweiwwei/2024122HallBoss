
import WareHouseItem from "../../../Manor/WareHouseItem";
import EventName from "../../../Config/EventName";
import GameDef from "../../../Config/GameDef";
import FacilityManager, { FacilityAdornmentUnlockType } from "../../../DataManager/FacilityManager";
import ManorManager from "../../../DataManager/ManorManager";
import { ItemDataHelper } from "../../../DataManager/NewBossOrderManager";
import { message } from "../../../Framework/Decorator";
import BaseComp from "../../../Framework/UI/BaseComp";
import ToastHelper from "../../../Helper/ToastHelper";
import WindowHelper from "../../../Helper/WindowHelper";

import Decorate from "./Decorate";
import FlowerAddBtn from "./FlowerAddBtn";
const { ccclass, property } = cc._decorator;

@ccclass
export default class FacilityDecoratePrefab extends BaseComp {
    @property(Decorate) decorate: Decorate = null;
    @property(cc.Prefab) wareHouseItemPrefab: cc.Prefab = null;
    @property(cc.Prefab) flowerAddBtnPrefab: cc.Prefab = null;

    @property(cc.Node) bottonPannel: cc.Node = null;
    @property(cc.ScrollView) scrollView: cc.ScrollView = null;
    @property(cc.Node) content: cc.Node = null;
    @property(cc.Node) flowerAddBtnContent: cc.Node = null;
    @property([cc.Node]) unlockMask: cc.Node[] = [];


    private flowerAddBtns: FlowerAddBtn[] = [];
    private wareHouseItems: WareHouseItem[] = [];
    private facilityid: number = -1;
    initOnLoad() {
        // this.node.on(cc.Node.EventType.TOUCH_START, this.onTouchStart, this);
    }
    onTouchStart(e) {
        console.log(e)
    }
    init(fid: number) {
        this.facilityid = fid
        this.decorate.init(this.facilityid)
        // this.refItems()
        this.refUnlock()
        this.initbtns()
        this.refBtns()
    }
    updateState() {
    }
    setPet(id: number) {
    }
    handerClick(e: cc.Event, data: string) {
    }
    // @message([EventName.refacilityAdorments])
    // refItems() {
    //     let lst = ManorManager.s_instance.getBouquetList();
    //     this.wareHouseItems.forEach(item => item.node.active = false)
    //     lst.filter(it => it.isFree()).forEach((it, idx) => {
    //         if (!this.wareHouseItems[idx]) {
    //             let nd = cc.instantiate(this.wareHouseItemPrefab)
    //             nd.parent = this.content
    //             this.wareHouseItems[idx] = nd.getComponent(WareHouseItem)
    //         }
    //         this.wareHouseItems[idx].node.active = true
    //         this.wareHouseItems[idx].initFacilityBouquet(it.uniqueId, this.itemClick.bind(this))
    //     })
    // }
    @message([EventName.refacilityAdormentsAreaUnlock])
    refUnlock() {
        let ador = FacilityManager.s_instance.getfacilityAdormentById(this.facilityid)
        this.unlockMask[0].active = !ador.isUnlock(FacilityAdornmentUnlockType.topLeft)
        this.unlockMask[1].active = !ador.isUnlock(FacilityAdornmentUnlockType.topright)
        this.unlockMask[2].active = !ador.isUnlock(FacilityAdornmentUnlockType.bottomLeft)
        this.unlockMask[3].active = !ador.isUnlock(FacilityAdornmentUnlockType.bottomcenter)
        this.unlockMask[4].active = !ador.isUnlock(FacilityAdornmentUnlockType.bottomright)
    }
    initbtns() {//按钮都是固定位置
        for (let i = 0; i < 12; i++) {
            if (!this.flowerAddBtns[i]) {
                let nd = cc.instantiate(this.flowerAddBtnPrefab)
                nd.parent = this.flowerAddBtnContent
                this.flowerAddBtns[i] = nd.getComponent(FlowerAddBtn)
            }
            this.flowerAddBtns[i].node.active = true
            let blockPos: [number, number] = [(i % 6) * 2 + 3, Math.floor(i / 6) * 9 + 4]
            this.flowerAddBtns[i].node.setPosition(this.decorate.blockPosToCenterPos(blockPos, [2, 2]))
            this.flowerAddBtns[i].init([blockPos[0], blockPos[1]], Math.floor(i / 6) + 1, (i % 6) + 1, this.addFlowerHandler.bind(this))
        }
    }
    @message([EventName.refacilityAdormentsAreaUnlock, EventName.refacilityAdorments])
    refBtns() {
        this.flowerAddBtns.forEach(comp => comp.node.active = true);
        [1, 3, 5, 6, 8, 9, 11].forEach((idx) => {
            this.flowerAddBtns[idx].node.active = false;
        })
        let countList = this.decorate.getFloorDecorateCount()
        let ador = FacilityManager.s_instance.getfacilityAdormentById(this.facilityid)
        if (countList[1].length >= ador.getBottomUnlockCount()) {
            this.flowerAddBtns.filter(comp => comp.floor === 1).forEach(comp => comp.node.active = false)//数量满了就全隐藏
        } else {
            if (!ador.isUnlock(FacilityAdornmentUnlockType.bottomLeft)) {//未解锁区域的按钮隐藏
                this.flowerAddBtns.filter(comp => comp.floor === 1).forEach(comp => {
                    if ([1, 2].indexOf(comp.btnid) !== -1) {
                        comp.node.active = false;
                    }
                })
            }

            if (!ador.isUnlock(FacilityAdornmentUnlockType.bottomcenter)) {
                this.flowerAddBtns.filter(comp => comp.floor === 1).forEach(comp => {
                    if ([2, 3, 4, 5].indexOf(comp.btnid) !== -1) {
                        comp.node.active = false;
                    }
                })
            }

            if (!ador.isUnlock(FacilityAdornmentUnlockType.bottomright)) {
                this.flowerAddBtns.filter(comp => comp.floor === 1).forEach(comp => {
                    if ([5, 6].indexOf(comp.btnid) !== -1) {
                        comp.node.active = false;
                    }
                })
            }

            this.flowerAddBtns.filter(comp => comp.floor === 1).forEach(comp => {//与其他装饰建筑冲突则隐藏按钮
                if (this.decorate.checkConflict(-1, comp.blockpos, [2, 2])) {
                    comp.node.active = false;
                }
            })
        }
        if (countList[2].length >= ador.getTopUnlockCount()) {
            this.flowerAddBtns.filter(comp => comp.floor === 2).forEach(comp => comp.node.active = false)
        } else {
            if (!ador.isUnlock(FacilityAdornmentUnlockType.topright)) {
                this.flowerAddBtns.filter(comp => comp.floor === 2).forEach(comp => {
                    if ([4, 5, 6].indexOf(comp.btnid) !== -1) {
                        comp.node.active = false;
                    }
                })
            }
            this.flowerAddBtns.filter(comp => comp.floor === 2).forEach(comp => {
                if (this.decorate.checkConflict(-1, comp.blockpos, [2, 2])) {
                    comp.node.active = false;
                }
            })
        }
    }
    addFlowerHandler(floor: 1 | 2, btnid: number) {
        this.showItems(-1, [(btnid - 1) * 2 + 3, (floor - 1) * 9 + 4])
    }
    unlockBtn(e: cc.Event, data: string) {
        let unlock = Number(data) as FacilityAdornmentUnlockType
        if (unlock >= 0 && unlock <= 5) {
            let ador = FacilityManager.s_instance.getfacilityAdormentById(this.facilityid)
            if (!ador.isUnlock(unlock)) {
                if (!ador.isUnlock(unlock - 1)) {
                    ToastHelper.showTip(MultilingualAllCode.Global.facilitidecoratetip.unlockPre)
                    return;
                }
                let items = ItemDataHelper.formatItemsFromList(GameDef.FacilityDecorateUnlock[unlock]);
                WindowHelper.s_instance.openWnd('CommonItemListConfirmWindow', null, [MultilingualAllCode.Global.common_tip.unlock_tip,
                () => {
                    if (ItemDataHelper.subOfBagInCondition(items)) {
                        ador.unlock(unlock)
                    } else {
                        ToastHelper.showTip(MultilingualAllCode.Global.common_tip.lack)
                    }
                },
                    null,
                    null,
                    null,
                    items
                ])
            }
        }
    }

    private curSelectedUid = -1;
    private btnBlockPos: [number, number] = null;
    showItems(uid: number, blockPos: [number, number]) {
        this.curSelectedUid = uid
        this.btnBlockPos = blockPos
        this.bottonPannel.active = true;
        let lst = ManorManager.s_instance.getBouquetList();
        this.wareHouseItems.forEach(item => item.node.active = false)
        lst.filter(it => { return (it.isFree() || it.getUid() === this.curSelectedUid) }).forEach((it, idx) => {
            if (!this.wareHouseItems[idx]) {
                let nd = cc.instantiate(this.wareHouseItemPrefab)
                nd.parent = this.content
                this.wareHouseItems[idx] = nd.getComponent(WareHouseItem)
            }
            this.wareHouseItems[idx].node.active = true
            this.wareHouseItems[idx].initFacilityBouquet(it.uniqueId, this.itemClick.bind(this))
            this.wareHouseItems[idx].setCheck(it.uniqueId === this.curSelectedUid)
        })
    }
    onFlowerClick(uid: number) {
        let ador = FacilityManager.s_instance.getfacilityAdormentById(this.facilityid)
        this.showItems(uid, [ador.adornments[uid][0], ador.adornments[uid][1]])
    }
    hideItems() {
        this.curSelectedUid = -1
        this.btnBlockPos = null
        this.bottonPannel.active = false;
    }
    itemClick(uid: number) {
        if (this.bottonPannel.active) {
            if (this.curSelectedUid === -1) {
                this.decorate.buildLand(uid, this.btnBlockPos)
                this.showItems(uid, this.btnBlockPos)
            } else if (uid === this.curSelectedUid) {
                this.decorate.removeLand(uid)
                this.showItems(-1, this.btnBlockPos)
            } else if (uid !== this.curSelectedUid) {
                this.decorate.removeLand(this.curSelectedUid)
                this.decorate.buildLand(uid, this.btnBlockPos)
                this.showItems(uid, this.btnBlockPos)
            }
        }
        // this.decorate.switchState('build', uid)
    }
}