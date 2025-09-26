import BaseComp from "../../Framework/UI/BaseComp";

const {ccclass, menu, property} = cc._decorator;
@ccclass
@menu("Games/Comps/SelectBox")
export default class SelectBox extends BaseComp{
    @property([cc.Sprite])
    iconSps:cc.Sprite[] = [];

    @property([cc.SpriteFrame])
    iconImgs:cc.SpriteFrame[] = [];

    @property([cc.Color])
    colors:cc.Color[] = [];

    private area:number;

    showErr(){
        this.iconSps.forEach(sp => {
            sp.spriteFrame = this.iconImgs[1];
            sp.node.children.forEach(node => node.color = this.colors[1]);
        });
        
    }

    showNormal(){
        this.iconSps.forEach(sp => {
            sp.spriteFrame = this.iconImgs[0];
            sp.node.children.forEach(node => node.color = this.colors[0]);
        });
    }

    setCount(num:number){
        for(let i = 0; i < this.iconSps.length; ++i){
            this.iconSps[i].node.active = i < num;
        }

        this.area = num;
    }
}