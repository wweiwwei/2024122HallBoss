import PropertyManager from "../../DataManager/PropertyManager";
import BaseComp from "../../Framework/UI/BaseComp";
import AutoMakeHelper from "../../Helper/AutoMakeHelper";

const { ccclass, property } = cc._decorator;

@ccclass
export default class AutoMake extends BaseComp {
    start(): void {
        this.schedule(this.autoAddMake, 10, cc.macro.REPEAT_FOREVER)
    }

    autoAddMake() {
        let makeDatas = PropertyManager.s_instance.get("makeVideoData");
        if (makeDatas.length > 0) {
            makeDatas.map(item => item.makeId).forEach(makeId => {
                let makeData = PropertyManager.s_instance.getMakeVideoDataByMakeId(makeId)
                if (makeData) {
                    AutoMakeHelper.s_instance.updateAutoMake(makeData.makeId)
                }
            })
        }
    }
}