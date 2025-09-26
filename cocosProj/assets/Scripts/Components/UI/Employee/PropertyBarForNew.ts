import { PropertyIndex } from "../../../Window/EmployeeBreakUpWindow";
import GameDef from "../../../Config/GameDef";
import { EmployeeAttr } from "../../../DataManager/EmployeeManager";
import BaseComp from "../../../Framework/UI/BaseComp";

const {ccclass, property, menu} = cc._decorator;

@ccclass
@menu('Comps/UI/PropertyBarForNew')
export default class PropertyBarForNew extends BaseComp {
    
    @property(cc.ProgressBar)
    progressBar:cc.ProgressBar = null;

    @property([cc.SpriteFrame])
    BarImgs:cc.SpriteFrame[] = [];

    @property(cc.Sprite)
    BarSp:cc.Sprite = null;

    @property([cc.Label])
    propertyLabels:cc.Label[] = [];

    @property(cc.Sprite)
    iconSp:cc.Sprite = null;

    @property([cc.SpriteFrame])
    propertyImg:cc.SpriteFrame[] = [];

    init(type:PropertyIndex,attr:EmployeeAttr){
        this.BarSp.spriteFrame = this.BarImgs[type];
        this.iconSp.spriteFrame = this.propertyImg[type];
        if(type===PropertyIndex.STRENGTH){
            this.propertyLabels[0].string = Math.round(attr.baseProperty.strength).toString();
            this.propertyLabels[1].string = '/'+Math.round(attr.finalBaseProperty.strength).toString();
            if(this.propertyLabels[2]){
                this.propertyLabels[2].string = Math.round(attr.buffProperty.strength)>0?'+'+Math.round(attr.buffProperty.strength):'';
            }
            const progress = attr.baseProperty.strength/attr.finalBaseProperty.strength;
            this.progressBar.progress = progress;
            this.progressBar.node.width = 65 + 200/GameDef.maxProperty*attr.finalBaseProperty.strength;
            this.progressBar.totalLength = 65 + 200/GameDef.maxProperty*attr.finalBaseProperty.strength-2;
        }else if(type===PropertyIndex.WIT){
            this.propertyLabels[0].string = Math.round(attr.baseProperty.wit).toString();
            this.propertyLabels[1].string = '/'+Math.round(attr.finalBaseProperty.wit).toString();
            if(this.propertyLabels[2]){
                this.propertyLabels[2].string = Math.round(attr.buffProperty.wit)>0?'+'+Math.round(attr.buffProperty.wit):'';
            }
            const progress = attr.baseProperty.wit/attr.finalBaseProperty.wit;
            this.progressBar.progress = progress;
            this.progressBar.node.width = 65 + 200/GameDef.maxProperty*attr.finalBaseProperty.wit;
            this.progressBar.totalLength = 65 + 200/GameDef.maxProperty*attr.finalBaseProperty.wit-2;
        }else if(type===PropertyIndex.SPEED){
            this.propertyLabels[0].string = Math.round(attr.baseProperty.speed).toString();
            this.propertyLabels[1].string = '/'+Math.round(attr.finalBaseProperty.speed).toString();
            if(this.propertyLabels[2]){
                this.propertyLabels[2].string = Math.round(attr.buffProperty.speed)>0?'+'+Math.round(attr.buffProperty.speed):'';
            }
            const progress = attr.baseProperty.speed/attr.finalBaseProperty.speed;
            this.progressBar.progress = progress;
            this.progressBar.node.width = 65 + 200/GameDef.maxProperty*attr.finalBaseProperty.speed;
            this.progressBar.totalLength = 65 + 200/GameDef.maxProperty*attr.finalBaseProperty.speed-2;
        }
    }
}
