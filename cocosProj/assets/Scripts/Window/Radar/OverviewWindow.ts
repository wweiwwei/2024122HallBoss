import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import GameDataManager from "../../DataManager/GameDataManager";
import { RadarMapInfo, RadarResourceInfo } from "../../DataManager/NetworkManager";
import UIScrollList from "../../Framework/UI/UIScrollList";
import OverviewItem, { OverviewItemData } from "./OverviewItem";

export class OverviewWindowData {
    progress: number = 0
    spareListNum: number = 0
    allListNum: number = 0
    item: OverviewItemData
}
const { ccclass, menu, property } = cc._decorator;

@ccclass//总览
@menu("Window/OverviewWindow")
export default class OverviewWindow extends BaseWindow {

    @property(cc.ProgressBar) progressBar: cc.ProgressBar = null
    @property(cc.Label) PBLeftLabel: cc.Label = null
    @property(cc.Label) PBRightLabel: cc.Label = null

    @property(UIScrollList) uIScrollList: UIScrollList<OverviewItem> = null

    onShown(args?: any[]) {
        let info = args[0]
        this.refItem(info)
        this.progressBar.progress = info.power / GConfig.radar.dailyPower

        this.PBLeftLabel.string = (GConfig.radar.pickQueue - info.queue.length).toString()
        this.PBRightLabel.string = GConfig.radar.pickQueue.toString();
    }

    onHide() {

    }

    refItem(data: any) {
        let mapList: { data: OverviewItemData }[] = []
        data.queue.forEach((element) => {
            let eid = new OverviewItemData()
            eid.info = element
            mapList.push({ data: eid })
        });

        this.uIScrollList.setState(mapList)
    }

}