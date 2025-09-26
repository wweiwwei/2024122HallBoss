
import GameDef from "../../../Config/GameDef";
import { ItemData } from "../../../DataManager/NewBossOrderManager";
import SalesStationManager, { SalesSationAction, SalesStationCustomInfo, SalesStationCustomState, SalesStationInfo } from "../../../DataManager/SalesStationManager";
import { CLICKLOCK } from "../../../Framework/Decorator";
import SaleStationBuffHelper from "../../../Helper/SalesStation/SaleStationBuffHelper";
import KnapsackListItem from "../../UI/Knapsack/KnapsackListItem";
import Employee from "./Employee";

const { ccclass, property, menu } = cc._decorator;
@ccclass
@menu("Comps/Roles/EmployeeOnSalesStation")
export default class EmployeeOnSalesStation extends Employee {
    @property(cc.ProgressBar) progress: cc.ProgressBar = null;
    @property(cc.Prefab) knapsackPrefab: cc.Prefab = null;
    private customUniqueId: number;
    initOnLoad() {
    }
    init(customUniqueId: number) {
        this.customUniqueId = customUniqueId
        let info = SalesStationManager.s_instance.getCustomInfoByUniqueId(customUniqueId)
        super.init(info.id)
        this.updateCustomState()
    }
    stopCustomState() {
        SalesStationManager.s_instance.syncCustomState(this.customUniqueId, { pos: new cc.Vec2(this.node.position.x, this.node.position.y) })
        cc.Tween.stopAllByTarget(this.node)
    }
    updateCustomState(option?: { skipSetAni?: boolean }) {
        let info = SalesStationManager.s_instance.getCustomInfoByUniqueId(this.customUniqueId)
        if (!info) {
            console.log(this.customUniqueId, '顾客不存在,等待被清除')
            return;
        }
        let curCustomState = info.customState
        this.node.position = cc.v2(info.position.x, info.position.y)
        let dt = Math.abs(info.targetPosition.x - info.position.x) / info.speed
        if (!option?.skipSetAni) {
            this.setActionState('walk')
        }
        this.setDirect(info.targetPosition.x > info.position.x ? 'right' : 'left')
        cc.tween(this.node)
            .to(Math.max(dt, 1.0), { position: cc.v2(info.targetPosition.x, info.targetPosition.y) })
            .call(() => {
                let updateNext = () => {
                    let result = SalesStationManager.s_instance.updateCustomNextState(this.customUniqueId)
                    if (!result) { return }
                    if (result.NextState !== SalesStationCustomState.destory) {//destory状态会清除数据，所以不能再更新状态了，而是等节点被删除
                        if (result.ActionList.length > 0) {
                            this.processActions(result.ActionList, () => {
                                this.updateCustomState(curCustomState === SalesStationCustomState.chargeWait && result.NextState === SalesStationCustomState.chargeWait ? { skipSetAni: true } : null)
                            })
                        } else {
                            this.updateCustomState(curCustomState === SalesStationCustomState.chargeWait && result.NextState === SalesStationCustomState.chargeWait ? { skipSetAni: true } : null)
                        }
                    }
                }
                if (curCustomState === SalesStationCustomState.chooseItem) {
                    this.progress.node.active = true
                    this.progress.progress = 0;
                    this.setActionState('idle')
                    cc.tween(this.progress)
                        .to(GameDef.SalesStaion.CustomChooseItemInterval, { progress: 1 })
                        .call(() => {
                            this.progress.node.active = false
                            updateNext()
                        })
                        .start()
                } else if (curCustomState === SalesStationCustomState.charge) {
                    this.progress.node.active = true
                    this.progress.progress = 0;
                    this.setActionState('idle')
                    let EmployeeServiceInterval = SaleStationBuffHelper.getCashierTimeCost() / 1000
                    cc.tween(this.progress)
                        .to(EmployeeServiceInterval, { progress: 1 })
                        .call(() => {
                            this.progress.node.active = false
                            updateNext()
                        })
                        .start()
                } else {
                    updateNext()
                }
            })
            .start()
    }

    processActions(actions: SalesSationAction[], callback: Function) {
        let index = 0;
        let processNext = () => {
            if (index < actions.length) {
                this.processAction(actions[index++], processNext)
            } else {
                callback()
            }
        }
        processNext()
    }
    processAction(action: SalesSationAction, finishedcallback: Function) {
        if (action.actionType === 'Dialogue') {
            this.setActionState('idle')
            let dt = action.actionTime
            let text = action.actionData as string;
            this.showDialogue(text, dt)
            cc.tween(this.node)
                .delay(dt)
                .call(() => {
                    finishedcallback()
                })
                .start()
        } else if (action.actionType === 'Delay') {
            let dt = action.actionTime
            cc.tween(this.node)
                .delay(dt)
                .call(() => {
                    finishedcallback()
                })
                .start()
        } else if (action.actionType === 'PurchaseAni') {
            let dt = action.actionTime
            let itemdataList = action.actionData as ItemData[];
            let itemList = []//物品一个个分开展示动画
            itemdataList.forEach(item => {
                for (let i = 0; i < item.count; i++) {
                    if (item.id > 0) {
                        itemList.push(item.id)
                    } else {
                        console.error('error:', itemdataList)
                    }
                }
            })
            for (let i = 0; i < itemList.length; i++) {
                let nd = cc.instantiate(this.knapsackPrefab)
                nd.getComponent(KnapsackListItem).initWithoutFrame(itemList[i], 1, { disableFrame: true, disableCount: true })
                let pnd = new cc.Node()
                nd.parent = pnd
                pnd.parent = this.node
                pnd.position = cc.v2(0, 170)
                pnd.scale = 0.6
                cc.tween(pnd)
                    .delay(i * 0.1)
                    .to(0.05, { position: cc.v2(10, 180) })
                    .to(dt, { position: cc.v2(0, 55), scale: 0.3 })
                    .call(() => {
                        pnd.removeFromParent()
                        if (i === itemList.length - 1) {
                            finishedcallback()
                        }
                    })
                    .start()
            }
        } else {
            finishedcallback()
        }
    }
    update() {
    }
    setActionState(state: 'walk' | 'idle' | 'idle_s') {
        this.spine.animation = state;
    }
    setDirect(dir: 'left' | 'right') {
        if (dir === 'left') {
            this.spine.node.scaleX = Math.abs(this.node.scaleX)
        } else {
            this.spine.node.scaleX = Math.abs(this.node.scaleX) * -1
        }
    }
    @CLICKLOCK(4, false)
    showDialogue(dialogue: string, second: number = 2): void {
        this.dialogueNode.active = true;
        this.dialogueLabel.string = dialogue;
        this.scheduleOnce(() => {
            this.dialogueNode.active = false;
        }, second);
    }
}