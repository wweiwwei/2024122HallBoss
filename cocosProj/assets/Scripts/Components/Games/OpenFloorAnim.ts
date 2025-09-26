import EventName from "../../Config/EventName";
import GameDef from "../../Config/GameDef";
import SoundTool from "../../DataTool/SoundTool";
import { Dispatcher } from "../../Framework/Events/Dispatcher";
import BaseComp from "../../Framework/UI/BaseComp";
const {ccclass, menu, property} = cc._decorator;
@ccclass
@menu('Comps/Games/OpenFloorAnim')
export default class OpenFloorAnim extends BaseComp{
    @property(cc.Node)
    caveNode:cc.Node = null;

    @property(cc.SpriteFrame)
    stepSpr:cc.SpriteFrame = null;

    init(stepIdx:number){
        this.caveNode.children[stepIdx].getComponent(cc.Sprite).spriteFrame = this.stepSpr;
        Dispatcher.dispatchEvent(EventName.hideMainUI);
        SoundTool.playEffect(GameDef.SoundUnlockFloor);
    }

    onAnimationEnd(){
        this.node.destroy();
        Dispatcher.dispatchEvent(EventName.showMainUI);
    }
}