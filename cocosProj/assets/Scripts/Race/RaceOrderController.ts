import GameDef from "../Config/GameDef";
import GameDataManager from "../DataManager/GameDataManager";
import MissionManager from "../DataManager/MissionManager";
import { message } from "../Framework/Decorator";
import BaseComp from "../Framework/UI/BaseComp";
import ArrayTool from "../Utils/ArrayTool";
import NodeHelper from "../Utils/NodeHelper";
import RaceHamster from "./Components/RaceHamster";
import RaceData from "./Data/RaceData";
import { RaceHamsterOrder } from "./Data/RaceOrderManager";
import RaceEventName from "./Event/RaceEventName";

const {ccclass, property, menu} = cc._decorator;


@ccclass
export default class RaceOrderController extends BaseComp {

    @property(cc.Node)
    HamsterArea:cc.Node = null;

    @property(cc.Prefab)
    hamsterPrefab:cc.Prefab = null;

    @property(cc.Node)
    roleBubbleArea:cc.Node = null;

    private staffOrderTimer:number = 0;

    initOnLoad(){
        // cc.game.on(cc.game.EVENT_SHOW, ()=>{
        //     RaceData.s_instance.getManager("Order").refreshTakeawayOrders();
        //     this.showDeliverMan();
        // }, this);
        let hamsterOrders = RaceData.s_instance.getManager("Order").getHamsterOrders();
        for(let i = 0; i < hamsterOrders.length; ++i){
            this.addHamsterMan(hamsterOrders[i],false);
        }
        // RaceData.s_instance.getManager("Order").refreshTakeawayOrders();
        // this.showDeliverMan();
    }

    @message(RaceEventName.showHamster)
    showHamster(){
        this.roleBubbleArea.active = true;
        this.HamsterArea.active = true;
    }

    @message(RaceEventName.hideHamster)
    hideHamster(){
        this.roleBubbleArea.active = false;
        this.HamsterArea.active = false;
    }

    @message(RaceEventName.addHamsterOrder)
    addHamsterMan(order:RaceHamsterOrder,showAnim=true){
        let node = cc.instantiate(this.hamsterPrefab);
        this.HamsterArea.addChild(node);
        const bubble = node.getChildByName("bubble");
        NodeHelper.changeParent(bubble,this.roleBubbleArea);
        let floor:number;
        // if(RaceData.s_instance.getManager("Order").getHamsterOrderTimes()<1){
        //     node.x = 0;
        //     node.y = -2 * GameDef.CaveHeight + 25;
        //     floor = 1;
        // }else{
            floor = Math.floor(Math.random() * RaceData.s_instance.getConfig().getMaxFloor());
            const xAvailable = [1,2,3,4,5,6,7,8,9];
            const x = ArrayTool.getRandomElement(xAvailable);
            node.x = (x - (GameDef.CaveColumn - 2) / 2 - 0.5) * GameDef.CaveWidth;
            node.y = -(floor+1)* GameDef.CaveHeight + 25;
        // }
        node.getComponent(RaceHamster).init(order,showAnim,floor);

    }

    // @message(EventName.showDeliverMan)
    // showDeliverMan(){
    //     const takeAwayUnlock = GameDataManager.s_instance.checkSystemOpen(GameDef.SystemUnlockId.takeAwayOrder);
    //     if(!takeAwayUnlock)return;
    //     if(!OrderManager.s_instance.isTakeawayOrdersFinish()){
    //         if(this.takeawayArea.childrenCount > 0) return;
    //         let node = cc.instantiate(this.deliveryManPrefab);
    //         this.takeawayArea.addChild(node);
    //     }
    // }

    update(dt){
        const lv = RaceData.s_instance.getConfig().getRaceLevel();
        const lvTbl = MissionManager.s_instance.getMissionLvTbl(lv);
        if(RaceData.s_instance.getManager("Order").getHamsterCount() < GameDataManager.s_instance.getHamsterOrderMax() + lvTbl.HamsterCount){
            this.staffOrderTimer += dt;
            if(this.staffOrderTimer > RaceData.s_instance.getManager("Order").getHamsterColdTime()){
                if(this.staffOrderTimer > 5){
                    this.staffOrderTimer = 0;
                    RaceData.s_instance.getManager("Order").addHamsterOrder();
                }
            }
        }
    }

}