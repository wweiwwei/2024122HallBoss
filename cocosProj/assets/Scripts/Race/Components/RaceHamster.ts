import GameDef from "../../Config/GameDef";
import GameDataManager from "../../DataManager/GameDataManager";
import { message } from "../../Framework/Decorator";
import BaseComp from "../../Framework/UI/BaseComp";
import Loader from "../../Utils/Loader";
import NodeHelper from "../../Utils/NodeHelper";
import RaceData from "../Data/RaceData";
import { RaceHamsterOrder } from "../Data/RaceOrderManager";
import RaceEventName from "../Event/RaceEventName";
import RaceWindowHelper from "../Window/RaceWindowHelper";
import RaceWindowName from "../Window/RaceWindowName";


const {ccclass, property, menu} = cc._decorator;
@ccclass
export default class RaceHamster extends BaseComp{
    @property(cc.Sprite)
    formulaIcon:cc.Sprite = null;

    @property(cc.Node)
    finishNode:cc.Node = null;

    @property(cc.Node)
    bubbleNode:cc.Node = null;

    @property(sp.Skeleton)
    spine:sp.Skeleton = null;

    @property(cc.Node)
    newLabelNode:cc.Node = null;

    @property(cc.Node)
    refreshNode:cc.Node = null;

    private order:RaceHamsterOrder = null;
    private isWalk:boolean = false;
    private speed:number = 0;
    private director:number = 1;
    // private maxPosX:number = 0;
    private showAnim:boolean;
    private floor:number;
    private minX:number;
    private maxX:number;

    init(order:RaceHamsterOrder,showAnim:boolean,floor:number){
        this.floor = floor;
        this.newLabelNode.active = false;
        this.order = order;
        this.showAnim = showAnim;
        let tbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(order.formulaId);
        Loader.loadMaterialImg(tbl.Image,(sp:cc.SpriteFrame) => {
            this.formulaIcon.spriteFrame = sp;
            this.formulaIcon.node.scale = 100 / sp.getOriginalSize().height;
        });
        this.refBubble();
        this.bubbleNode.active = false;
        this.scheduleOnce(() =>{
            // if(RaceData.s_instance.getManager("Order").getHamsterOrderTimes()<1){
            //     this.playIdle();
            // }else{
                this.playWalk();
            // }
            this.changeDirector();
        }, 95 / 30);
    }

    update(dt:number){
        if(this.isWalk){
            this.node.x += this.speed * dt * this.director;
            this.spine.node.scaleX = this.director > 0?-0.5:0.5;
            if(this.node.x > this.maxX){
                this.director = -1;
            } else if(this.node.x < this.minX){
                this.director = 1;
            }
        }
        NodeHelper.setPosInNodeSpace(this.bubbleNode,cc.v2(0,120),this.node);
    }

    setMoveRange(){
        const xAvailable = [1,2,3,4,5,6,7,8,9];
        this.minX = (Math.min(...xAvailable) - (GameDef.CaveColumn - 2) / 2 - 0.5) * GameDef.CaveWidth;
        this.maxX = (Math.max(...xAvailable) - (GameDef.CaveColumn - 2) / 2 - 0.5) * GameDef.CaveWidth;
    }

    playIdle(){
        this.spine.loop = true;
        this.spine.animation = "unit_idle";
        this.bubbleNode.active = true;
    }

    playWalk(){
        this.spine.loop = true;
        this.spine.animation = "unit_walk";
        this.setMoveRange();
        // this.maxPosX = this.node.parent.parent.width / 2 - GameDef.CaveWidth;
        this.speed = Math.random() * 50 + 50;
        this.bubbleNode.active = true;
        this.isWalk = true;
        if(this.showAnim){
            // this.newLabelNode.active = true;
            this.refreshNode.active = true;
            // this.newLabelNode.getComponent(cc.Animation).on("stop",()=>{
            //     this.newLabelNode.active = false;
            // })
            this.refreshNode.getComponent(cc.Animation).on("stop",()=>{
                this.refreshNode.active = false;
            })
        }else{
            this.newLabelNode.active = false;
            this.refreshNode.active = false;
        }
    }

    playBack(){
        this.spine.loop = false;
        this.isWalk = false;
        this.spine.animation = "unit_back";
    }

    changeDirector(){
        this.director = Math.random() > 0.5?1:-1;
    }

    onBubbleBtnClicked(event:cc.Event){
        if(this.order){
            let tbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(this.order.formulaId);
            let stock:number = RaceData.s_instance.getManager("Knapsack").getGoodsById(tbl.id);
            if(stock >= this.order.count){
                RaceData.s_instance.getManager("Order").finishHamsterOrder(this.order.hamsterId);
            }else{
                RaceWindowHelper.s_instance.openWnd(RaceWindowName.RaceHamsterOrder, null, [this.order]);
            }
        } else {
            console.error("hamster order is null");
        }
        event.stopPropagation();
    }

    stopPropagation(event:cc.Event){
        event.stopPropagation();
    }

    @message(RaceEventName.refStorage)
    refBubble(){
        const complete = RaceData.s_instance.getManager("Knapsack").getGoodsById(this.order.formulaId) >= this.order.count;
        this.finishNode.active = complete;
    }

    @message(RaceEventName.finishHamsterOrder)
    finishOrder(id:number){
        if(id == this.order.hamsterId){
            this.playBack();
            this.bubbleNode.active = false;
            this.scheduleOnce(() =>{
                this.node.destroy();
            }, 50/30);
        }
    }

    releaseOnDestroy(){
        this.bubbleNode.destroy();
    }
}