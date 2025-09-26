import BossOrderRequireItem from "../../Scripts/Components/UI/NewBossOrder/BossOrderRequireItem";
import EventName from "../../Scripts/Config/EventName";
import KnapsackManager from "../../Scripts/DataManager/KnapsackManager";
import NewBossOrderManager from "../../Scripts/DataManager/NewBossOrderManager";
import { Dispatcher } from "../../Scripts/Framework/Events/Dispatcher";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import WindowName from "./WindowName";

const {ccclass, property, menu} = cc._decorator;

@ccclass
@menu("Window/NewBossOrderGoToWindow")
export default class NewBossOrderGoToWindow extends BaseWindow {
    
    @property(cc.Node)
    requireContainer:cc.Node = null;

    @property(cc.Prefab)
    requirePrefab:cc.Prefab = null;

    private index:number;

    onShown(args?: any[]) {
        this.index = args[0];
        const orderData = NewBossOrderManager.s_instance.getBossOrderData().orders[this.index];
        orderData.require.forEach((item,index)=>{
            const node = cc.instantiate(this.requirePrefab);
            node.getComponent(BossOrderRequireItem).init(this.index,index,true);
            this.requireContainer.addChild(node);
        })
    }

    onHide() {

    }

    onGoto(){
        const orderData = NewBossOrderManager.s_instance.getBossOrderData().orders[this.index];
        let formulaId:number;
        orderData.require.some(item=>{
            const storage = KnapsackManager.s_instance.getGoodsById(item.id);
            if(storage<item.count){
                formulaId = item.id;
                return true;
            }
            return false;
        })
        WindowHelper.s_instance.closeWnd(WindowName.NewBossOrderGotoMake,()=>{
            if(formulaId){
                Dispatcher.dispatchEvent(EventName.openMakeWnd,[formulaId]);
            }
        });
    }

}
