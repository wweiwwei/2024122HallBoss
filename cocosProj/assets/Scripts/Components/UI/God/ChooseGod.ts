import EventName from "../../../Config/EventName";
import { message } from "../../../Framework/Decorator";
import { Dispatcher } from "../../../Framework/Events/Dispatcher";
import BaseComp from "../../../Framework/UI/BaseComp";
import GodListItem from "./GodListItem";

const { ccclass, property } = cc._decorator;

@ccclass
export default class ChooseGod extends BaseComp {
    @property(cc.Node) GodListItem: cc.Node = null;
    @property(cc.Node) chooseNode: cc.Node = null;
    @property(cc.Node) tipsNode: cc.Node = null; // 准备后的
    @property(cc.Label) countLabel: cc.Label = null; // 准备后的

    private id: number = null;
    private level: number = null;
    init(id: number, level: number, count: number) {
        this.id = id;
        this.level = level;
        this.countLabel.string = `${count}`;
        this.GodListItem.getComponent(GodListItem).init(id, level);
    }

    @message(EventName.chooseHide)
    hideChoose() {
        this.chooseNode.active = false;
        this.tipsNode.active = false;
    }

    onClickChoose() {
        Dispatcher.dispatchEvent(EventName.chooseHide);
        this.chooseNode.active = true;
        this.tipsNode.active = true;
        Dispatcher.dispatchEvent(EventName.GodItemSet, [[this.id, this.level]]);
    }



}
