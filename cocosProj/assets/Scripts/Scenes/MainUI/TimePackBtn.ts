import GameDataManager from "../../DataManager/GameDataManager";
import PackManager, { PackConfigHelper } from "../../DataManager/Pack/PackManager";
import { CLICKLOCK } from "../../Framework/Decorator";
import BaseComp from "../../Framework/UI/BaseComp";
import DateTool from "../../Utils/DateTool";
import Loader from "../../Utils/Loader";

const { ccclass, property } = cc._decorator;

@ccclass
export default class TimePackBtn extends BaseComp {
    @property(cc.Sprite) img_sp: cc.Sprite = null;
    private info: { packId: number[], endTime: number, ruleCode: number };

    init(info: { packId: number[], endTime: number, ruleCode: number }) {
        this.info = info;
        const tbl = PackConfigHelper.s_instance.getPackTblByRuleCode(info.ruleCode);
        Loader.loadMainEntranceImgWithPromise(tbl.entranceImg, (err, sf) => {
            if (err) console.log(err);
            if (sf) {
                this.img_sp.spriteFrame = sf;
            }
        });
        this.refTime();
        this.schedule(this.refTime, 1);
    }

    refTime() {
        const now = GameDataManager.s_instance.getPerformTime();
        const endTime = this.info.endTime;
        if (endTime === -1) {
            this.node.getChildByName("time").active = false
            this.node.getChildByName("timebg").active = false
            this.node.height = 140
            return
        }
        const remainTime = endTime - now;
        if (remainTime > 0) {
            this.node.getChildByName("time").getComponent(cc.Label).string = DateTool.formatMillisecondTohhmmss(remainTime);
        } else {
            this.node.active = false;
        }
    }

    @CLICKLOCK(0.1)
    handleClick(event: cc.Event, data: string) {
        PackManager.s_instance.openPackWindow(this.info);
    }

}