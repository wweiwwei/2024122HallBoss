import GameDataManager from "../../../DataManager/GameDataManager";
import PlayerManager from "../../../DataManager/PlayerManager";
import PropertyManager from "../../../DataManager/PropertyManager";
import DateTool from "../../../Utils/DateTool";

const { ccclass, property } = cc._decorator;

@ccclass

export default class AutoMakeTime extends cc.Component {
    private sprite: cc.Sprite;
    private makeId: number;
    private tween: cc.Tween;
    private ref_remaintime: cc.RichText;
    init(makeId: number, remainTime: cc.RichText) {
        // 获取子节点上的Sprite组件
        this.sprite = this.node.getChildByName("TimerBar").getComponent(cc.Sprite);
        this.makeId = makeId
        this.ref_remaintime = remainTime
        // this.sprite.fillRange = 0;
        // this.startProgressOnce();
    }
    startProgressOnce() {
        let makeData = PropertyManager.s_instance.getMakeVideoDataByMakeId(this.makeId)
        if (!makeData) { return }
        // 现在的时间
        let now = GameDataManager.s_instance.getPerformTime();
        // 相差的毫秒数
        let diff = now - makeData.time;
        if (this.tween) {
            this.tween.stop();
        }
        if (diff === 0) {
            this.tween = cc.tween(this.sprite)
                .to(makeData.oneTime / 1000, { fillRange: 1 })
                .start()
            console.log(`yyyyyyyyy progress delay ${makeData.oneTime / 1000}`)
        }
        else if (diff > 0) {
            let count = Math.floor(diff / makeData.oneTime);
            let curtime = diff - count * makeData.oneTime;
            let remaintime = makeData.oneTime - curtime
            this.sprite.fillRange = curtime / makeData.oneTime
            console.log(`yyyyyyyyy progress delay ${remaintime / 1000}`)
            this.tween = cc.tween(this.sprite)
                .to(remaintime / 1000, { fillRange: 1 })
                .start()
        }
    }
    update(dt: number): void {
        let makeData = PropertyManager.s_instance.getMakeVideoDataByMakeId(this.makeId)
        if (!makeData) { return }
        // 现在的时间
        let now = GameDataManager.s_instance.getPerformTime();
        // 相差的毫秒数
        let diff = now - makeData.time;
        let count = Math.floor(diff / makeData.oneTime);
        let curtime = diff - count * makeData.oneTime;
        this.sprite.fillRange = curtime / makeData.oneTime
        if (this.ref_remaintime) {
            if (makeData.finalCount < makeData.maxCount) {
                this.ref_remaintime.node.active = true
                let _slotLevel = PlayerManager.s_instance.getSlotLevel();
                let str = LanguageTool.setLabelString(MultilingualAllCode.Global.common_tip.remain_time)
                this.ref_remaintime.string = `${str}${DateTool.formatToDDHHMMSS(Math.floor(makeData.oneTime * Math.ceil((makeData.maxCount - makeData.finalCount) / _slotLevel) - curtime))}`
            } else {
                this.ref_remaintime.node.active = false
            }
        }
    }
}