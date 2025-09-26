import WindowName from "../../Window/WindowName";
import { message } from "../../Framework/Decorator";
import BaseWindow from "../../Framework/UI/BaseWindow";
import RuleTextHelper from "../../Helper/RuleTextHelper";
import { RaceCaveTbl } from "../../tblDataManager/RaceCaveTbl";
import DateTool from "../../Utils/DateTool";
import RaceCaveItem from "../Components/RaceCaveItem";
import RaceCaveHelper from "../Data/RaceCaveHelper";
import RaceData from "../Data/RaceData";
import RaceEventName from "../Event/RaceEventName";
import RaceStateHelper from "../RaceStateHelper";
import RaceWindowHelper from "./RaceWindowHelper";
import RaceWindowName from "./RaceWindowName";

const { ccclass, property, menu } = cc._decorator;

@ccclass
export default class RaceCaveWindow extends BaseWindow {

    @property(cc.Label)
    timeLabel: cc.Label = null;

    @property(cc.Node)
    container: cc.Node = null;

    @property(cc.Prefab)
    caveItem: cc.Prefab = null;

    @property(cc.Node)
    ScrollNode: cc.Node = null;

    private allCaveTbls: RaceCaveTbl[];
    private allRaceCaveItem: RaceCaveItem[] = [];

    private inited = false;

    onShown(args?: any[]) {
        this.refTime();
        this.schedule(() => {
            this.refTime();
        }, 1);
        this.schedule(() => {
            RaceCaveHelper.s_instance.refresh()
        }, 60);
        this.allCaveTbls = RaceData.s_instance.getConfig().getAllCaveTbl();
        RaceCaveHelper.s_instance.refresh();
    }

    @message(RaceEventName.RaceRefreshCave)
    refreshCave() {
        if (!this.inited) {
            this.inited = true;
            this.allCaveTbls.forEach(tbl => {
                const item = cc.instantiate(this.caveItem);
                const comp = item.getComponent(RaceCaveItem);
                comp.init(tbl.id);
                this.allRaceCaveItem.push(comp);
                this.container.addChild(item);
            })
        }
        this.allRaceCaveItem.forEach(comp => comp.refresh())
    }

    private refTime() {
        this.timeLabel.string = DateTool.formatMillisecondTohhmmss(RaceStateHelper.s_instance.getRemainTime());
    }

    onHide() {

    }

    onClose() {
        RaceWindowHelper.s_instance.closeWnd(RaceWindowName.RaceCave);
    }

    openRankWindow() {
        RaceWindowHelper.s_instance.openWnd(RaceWindowName.RaceCaveRank);
    }

    openRuleWindow() {
        RaceWindowHelper.s_instance.openWnd(WindowName.CommonRule, null, ["raceCave"])
    }

}