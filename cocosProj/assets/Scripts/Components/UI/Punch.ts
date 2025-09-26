import BaseComp from "../../Framework/UI/BaseComp";

const {ccclass, property} = cc._decorator; // 从 cc._decorator 命名空间中引入 ccclass 和 property 两个装饰器
@ccclass // 使用装饰器声明 CCClass
export default class Punch extends BaseComp{

    initOnLoad(){
        this.node.getComponent(cc.Animation).on("stop",()=>{
            this.node.destroy();
        })
    }
    
}