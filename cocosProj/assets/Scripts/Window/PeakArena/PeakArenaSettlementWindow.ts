import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/PeakArena/PeakArenaSettlementWindow")
export default class PeakArenaSettlementWindow extends BaseWindow {

    @property([cc.Node]) state: cc.Node[] = [];
    @property([cc.Label]) scoreFrom: cc.Label[] = [];
    @property([cc.Label]) scoreTo: cc.Label[] = [];
    @property([cc.Label]) rankFrom: cc.Label[] = [];
    @property([cc.Label]) rankTo: cc.Label[] = [];

    @property([cc.Label]) stage: cc.Label[] = [];
    onShown(args: [{ rank: number, point: number, stage: number }[]]) {
        let changeState = args[0]
        this.state[0].active = (changeState[0].point < changeState[1].point);
        this.state[1].active = !(changeState[0].point < changeState[1].point);
        [0, 1].forEach((item) => {
            this.scoreFrom[item].string = `积分:${changeState[0].point}`
            this.scoreTo[item].string = `积分:${changeState[1].point}`
            this.rankFrom[item].string = `排名:${changeState[0].rank}`
            this.rankTo[item].string = `排名:${changeState[1].rank}`
        })
        this.stage[0].string = `第${changeState[0].stage}轮`
        this.stage[1].string = `第${changeState[1].stage}轮`
    }
    onHide() {
    }
}
