import BaseWindow from "../../Framework/UI/BaseWindow";
import DateTool from "../../Utils/DateTool";
import ScrollOptimizer from "../../Utils/ScrollOptimizer";
import RaceCaveRankItem from "../Components/RaceCaveRankItem";
import RaceCaveHelper from "../Data/RaceCaveHelper";
import RaceStateHelper from "../RaceStateHelper";
import RaceWindowHelper from "./RaceWindowHelper";
import RaceWindowName from "./RaceWindowName";

const { ccclass, property, menu } = cc._decorator;

@ccclass
export default class RaceCaveRankWindow extends BaseWindow {

    @property(cc.Label)
    timeLabel: cc.Label = null;

    @property(cc.Node)
    rankItemContainer: cc.Node = null;

    @property(cc.Prefab)
    rankItem: cc.Prefab = null;

    @property(cc.Node)
    scrollNode: cc.Node = null;

    private optimizer: ScrollOptimizer;

    onShown(args?: any[]) {
        this.refTime();
        this.schedule(() => {
            this.refTime();
        }, 1);
        this.setRank();
        this.optimizer = new ScrollOptimizer(this.scrollNode);
    }

    private setRank() {
        const data = RaceCaveHelper.s_instance.getData();
        data.ranking.sort((a, b) => b.point - a.point).forEach((data, index) => {
            const rankItem = cc.instantiate(this.rankItem);
            rankItem.getComponent(RaceCaveRankItem).init(data, index + 1);
            this.rankItemContainer.addChild(rankItem);
        });
    }

    private refTime() {
        this.timeLabel.string = DateTool.formatMillisecondTohhmmss(RaceStateHelper.s_instance.getRemainTime());
    }

    onHide() {

    }

    onClose() {
        RaceWindowHelper.s_instance.closeWnd(RaceWindowName.RaceCaveRank);
    }

}

export class RacePlayer {
    constructor(
        public id: number,
        public icon: number,
        public name: string,
        public point: number,
        public nego: number,
        public pointRefresh: number
    ) { }
}