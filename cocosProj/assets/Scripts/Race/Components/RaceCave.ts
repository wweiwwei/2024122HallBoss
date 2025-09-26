import BaseComp from "../../Framework/UI/BaseComp";
import RaceData from "../Data/RaceData";

const {ccclass, menu, property} = cc._decorator;
@ccclass
@menu("Comps/Cave")
export default class Cave extends BaseComp {
    @property([cc.SpriteFrame])
    imgs:cc.SpriteFrame[] = [];

    @property(cc.Sprite)
    sp:cc.Sprite = null;

    @property([cc.Node])
    entranceNodes:cc.Node[] = [];

    @property([cc.SpriteFrame])
    entranceImg:cc.SpriteFrame[] = [];

    private floor:number = -1;
    private x:number = -1;

    init(x:number, floor:number ){
        this.x = x;
        this.floor = floor;
        const style = RaceData.s_instance.getManager("Facility").getFacilityByPos(this.x,this.floor);
        if(isNaN(style)) {
            console.error("Cave Image Style Error")
            return;
        }
        this.sp.spriteFrame = this.imgs[style];
        this.floor = floor;
        this.hideStairEntrance();
        this.refreshBtnStatus();

        if(style == 3){
            this.node.zIndex = 10;
            if(this.floor===0){
                this.entranceNodes[0].y+=5;
                this.entranceNodes[1].y+=3;
                this.entranceNodes[0].x+=17;
                this.entranceNodes[1].x+=17;
                this.entranceNodes[0].getComponent(cc.Sprite).spriteFrame = this.entranceImg[0];
                this.entranceNodes[1].getComponent(cc.Sprite).spriteFrame = this.entranceImg[1];
            }
        }
        this.CaveConquer();
    }

    showStairEntrance(){
        this.entranceNodes.forEach(node=>node.active = true);
    }

    hideStairEntrance(){
        this.entranceNodes.forEach(node=>node.active = false);
    }

    refreshBtnStatus(){
        const style = RaceData.s_instance.getManager("Facility").getFacilityByPos(this.x,this.floor);
        if(style == 3){
            this.sp.spriteFrame = this.imgs[style];
            this.showStairEntrance();
        }
    }

    onUnlockClicked(){

    }

    update(){
        const style = RaceData.s_instance.getManager("Facility").getFacilityByPos(this.x,this.floor);
        if(style == 3){
            this.entranceNodes[2].active = this.entranceNodes[2].children.length>0;
        }

    }

    CaveConquer(){

    }

}   
