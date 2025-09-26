import BaseComp from "../../../Framework/UI/BaseComp";

const {ccclass, property, menu} = cc._decorator;

@ccclass
@menu('Comps/Common/DestroyAfterPlayAnim')
export default class DestroyAfterPlayAnim extends BaseComp {

    initOnLoad(){
        const anim = this.node.getComponent(cc.Animation);
        anim.on("stop",()=>{
            this.node.destroy();
        })
    }

}
