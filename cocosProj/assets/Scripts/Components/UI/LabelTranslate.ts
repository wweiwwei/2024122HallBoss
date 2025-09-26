import BaseComp from "../../Framework/UI/BaseComp";
import numToString from "../../Utils/numToString";

const {ccclass, property} = cc._decorator;

@ccclass
export default class LabelTranslate extends BaseComp {

    private label:cc.Label;

    private nextValue:number = 0;
    private currentValue:number = 0;
    private preValue:number = 0;

    private endTime:number = 0;

    onLoad(){
        this.label = this.node.getComponent(cc.Label);
    }

    /**
	 * 最开始需要设置一次立刻更新设置label初始值
    */
    setTranslate(nextValue:number,Immediately:boolean=false){
        if(Immediately){
            this.label.string = numToString.s_instance.getNumString(nextValue);
            this.currentValue = nextValue;
            this.preValue = nextValue;
            this.nextValue = nextValue;
            return;
        }
        this.endTime = 0.2;
        this.nextValue = nextValue;
        this.preValue = this.currentValue;
    }

    update(dt:number){
        this.endTime -= dt;
        if(this.endTime<=0){
            this.preValue = this.nextValue;
            this.currentValue = this.nextValue;
            this.label.string = numToString.s_instance.getNumString(this.nextValue);
        }else{
            this.currentValue = this.preValue+(this.nextValue-this.preValue)*(0.2-this.endTime)*5
            this.label.string = numToString.s_instance.getNumString(this.currentValue);
        }
    }

}
