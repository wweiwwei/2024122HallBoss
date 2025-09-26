import TimeRecruitingItem from "../../Scripts/Components/UI/TimeRecruitingItem";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import PropertyManager from "../../Scripts/DataManager/PropertyManager";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import { RecruitMissionTbl } from "../../Scripts/tblDataManager/RecruitMissionTbl";
import ArrayTool from "../../Scripts/Utils/ArrayTool";
import DateTool from "../../Scripts/Utils/DateTool";

const { ccclass, property } = cc._decorator;

@ccclass
export default class TimeRecruitingWindow extends BaseWindow {
    @property(cc.Label) time: cc.Label = null;
    @property(cc.Label) showLevel: cc.Label = null;
    @property(cc.Label) tipsShow: cc.Label = null;
    @property(cc.Prefab) item: cc.Prefab = null;
    @property(cc.Node) itemParent: cc.Node = null;

    public tbl: RecruitMissionTbl[] = null;
    public RecruitingData = null;
    onShown(args?: any[]) {
        this.RecruitingData = PropertyManager.s_instance.get("RecruitingData");
        let nowTime = GameDataManager.s_instance.getDateNow();
        this.time.string = `${MultilingualAllCode.TimeRecruitingWindow.text2} ??value1==${DateTool.formatToDDHHMM(this.RecruitingData.time + DateTool.OneDay * 14 - nowTime)}`;
        this.schedule(() => {
            this.time.string = `${MultilingualAllCode.TimeRecruitingWindow.text2} ??value1==${DateTool.formatToDDHHMM(this.RecruitingData.time + DateTool.OneDay * 14 - GameDataManager.s_instance.getDateNow())}`;
        }, 60);
        this.tbl = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllRecruitMissionTbl());
        let num = this.RecruitingData.GetCount.length;
        if (num == 3) num = 2;
        this.tipsShow.string = `${MultilingualAllCode.TimeRecruitingWindow.text3}??value1==${this.tbl[num].Require}`;
        this.showLevel.string = `${MultilingualAllCode.TimeRecruitingWindow.text1}??value1==${num + 1}`;

        for (let i = 0; i < this.tbl.length; i++) {
            let item = cc.instantiate(this.item);
            item.parent = this.itemParent;
            item.getComponent(TimeRecruitingItem).init(this.tbl[i]);
        }
    }

    onHide() {

    }


}
