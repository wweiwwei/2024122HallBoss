import NetworkManager from "../../DataManager/NetworkManager";
import BaseWindow from "../../Framework/UI/BaseWindow";
import UIScrollList from "../../Framework/UI/UIScrollList";
import DailyRecordItem, { DailyRecordItemData } from "./DailyRecordItem";

class DailyRecordWindowData {
    ExplorationItemData: DailyRecordItemData
}
const { ccclass, menu, property } = cc._decorator;

@ccclass//日志
@menu("Window/DailyRecordWindow")
export default class DailyRecordWindow extends BaseWindow {

    @property(UIScrollList) uIScrollList: UIScrollList<DailyRecordItem> = null

    onShown(args?: any[]) {
        this.refItem(args[0])
    }

    onHide() {

    }

    refItem(data) {
        const arr: [] = data.history
        let state: { data: DailyRecordItemData }[] = []
        arr.reverse().forEach(element => {
            let data = new DailyRecordItemData()
            data.info = element
            state.push({ data: data })
        });

        this.uIScrollList.setState(state)
    }
}