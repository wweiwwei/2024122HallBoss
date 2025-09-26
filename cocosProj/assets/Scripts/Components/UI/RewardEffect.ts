import GameDef from "../../Config/GameDef";
import BezierHelper from "../../Utils/BezierHelper";

const {ccclass, property} = cc._decorator; // 从 cc._decorator 命名空间中引入 ccclass 和 property 两个装饰器
@ccclass // 使用装饰器声明 CCClass
export default class RewardEffect extends cc.Component{
    @property([cc.SpriteFrame])
    rewardSprs:cc.SpriteFrame[] = [];

    init(originWorldPos:cc.Vec2, type:number, finalWorldPososition?:cc.Vec2,cb?:Function){
        // type，0是金币，1是钻石
        let originPos = this.node.convertToNodeSpaceAR(originWorldPos);
        let sprFrame = this.rewardSprs[type];
        let finalNode:string;
        switch(type){
            case 0:
                finalNode = "Canvas/MainUI/Top/Coin/icon";
                break;
            case 1:
                finalNode = "Canvas/MainUI/Top/Diamond/icon";
                break;
        }
        let finalWorldPos = cc.find(finalNode).convertToWorldSpaceAR(cc.v2());
        if(finalWorldPososition){
            finalWorldPos = finalWorldPososition;
        }
        let finalPos = this.node.convertToNodeSpaceAR(finalWorldPos);
        let count = GameDef.RewardEffectCount;
        
        for(var i = 0; i < count; ++i){
            let node = new cc.Node();
            let spr = node.addComponent(cc.Sprite);
            spr.spriteFrame = sprFrame;

            let comp = node.addComponent(FlyComp);
            let midPos = cc.v2(originPos.x + i * 50 + (originWorldPos.x < finalWorldPos.x?-175:175), originPos.y - Math.random() * 300 + (originWorldPos.y < finalWorldPos.y?-400:400));
            comp.init(originPos, midPos, finalPos);
            node.parent = this.node;
        }

        this.scheduleOnce(()=>{
            if(cb){
                cb();   
            }
            this.node.destroy();
        }, 1.02);
    }

}

class FlyComp extends cc.Component{
    private p0:cc.Vec2;
    private p1:cc.Vec2;
    private p2:cc.Vec2;
    private totalTime:number = 1;
    private timer:number = 0;

    init(p0, p1, p2){
        this.p0 = p0;
        this.p1 = p1;
        this.p2 = p2;
        this.timer = 0;
    }

    update(dt){
        this.timer += dt;
        if(this.timer > 1)this.timer = 1;
        this.node.setPosition(BezierHelper.bezierCurve(this.p0, this.p1, this.p2, this.timer * this.timer / this.totalTime));
    }
}