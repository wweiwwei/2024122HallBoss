import BaseComp from "../../../Framework/UI/BaseComp";


const {ccclass, property, menu} = cc._decorator;

@ccclass
@menu('Comps/Common/MineSkillRange')
export default class MineSkillRange extends BaseComp {

    @property(cc.Node)
    placeNode:cc.Node = null;

    @property(cc.Node)
    rangeNode:cc.Node = null;

    @property([cc.SpriteFrame])
    IconImg:cc.SpriteFrame[] = [];

    @property(cc.Sprite)
    IconSp:cc.Sprite = null;

    setIcon(index:number){
        this.IconSp.spriteFrame = this.IconImg[index];
    }

    showPlace(){
        this.placeNode.active = true;
    }

    hidePlace(){
        this.placeNode.active = false;
    }

    showRange(){
        this.rangeNode.active = true;
    }

    hideRange(){
        this.rangeNode.active = false;
    }
}
