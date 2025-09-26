import EventName from "../../Config/EventName";
import GameDef from "../../Config/GameDef";
import SoundTool from "../../DataTool/SoundTool";
import { Dispatcher } from "../../Framework/Events/Dispatcher";
import BaseComp from "../../Framework/UI/BaseComp";
const {ccclass, menu, property} = cc._decorator;
@ccclass
@menu('Comps/Games/OpenCaveAnim')
export default class OpenCaveAnim extends BaseComp{

    @property(cc.Animation)
    anim:cc.Animation = null;

    private FacilityId:number;
    private offset = 0.55;

    setFacilityId(id:number){
        this.FacilityId = id;
    }

    initOnLoad(){
        // this.anim.on("stop",()=>{
        //     this.node.destroy();
        // })
        this.scheduleOnce(()=>{
            SoundTool.playEffect(GameDef.SoundUnlockCave);
        },this.offset);

    }

    releaseOnDestroy(){
        SoundTool.playMusic(GameDef.SoundBgm,true);
        Dispatcher.dispatchEvent(EventName.CaveOpenAnimEnd);
        if(this.FacilityId){
            Dispatcher.dispatchEvent("UnderGroundBuild"+this.FacilityId.toString());
        }
    }
}