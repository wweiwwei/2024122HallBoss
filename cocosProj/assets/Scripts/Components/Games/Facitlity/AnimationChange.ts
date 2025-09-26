import BaseComp from "../../../Framework/UI/BaseComp"
const {ccclass, menu, property} = cc._decorator;
@ccclass
@menu("Comps/Common/AnimationChange")
export default class AnimationChange extends BaseComp{
    @property(cc.Animation)
    anim:cc.Animation = null;

    @property([cc.String])
    clipsName:string[] = [];

    @property(cc.Integer)
    duration:number = 0;

    private index:number = 1;

    initOnLoad(){
        this.schedule(() =>{
            this.anim.play(this.clipsName[this.index++], 0);
            if(this.index > this.clipsName.length) this.index = 0;
        }, this.duration, cc.macro.REPEAT_FOREVER);
    }
}