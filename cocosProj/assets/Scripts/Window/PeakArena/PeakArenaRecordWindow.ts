import PeakArenaBetHistoryListItem from "../../../Scripts/Components/UI/Arena/PeakArenaBetHistoryListItem";
import NetworkManager, { PeakArenaFinalsInfo, PeakArenaPlayerListResult } from "../../../Scripts/DataManager/NetworkManager";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import BitTool from "../../../Scripts/Utils/BitTool";

const { ccclass, property } = cc._decorator;

@ccclass
export default class PeakArenaRecordWindow extends BaseWindow {

    @property(cc.Prefab) peakArenaBetHistoryPrefab: cc.Prefab = null;
    @property(cc.Label) wndTitle: cc.Label = null;

    @property(cc.Node) recordNode: cc.Node = null;
    @property(cc.ScrollView) recordScrollView: cc.ScrollView = null;
    @property(cc.Node) recordContent: cc.Node = null;
    private historyList: PeakArenaBetHistoryListItem[] = [];

    private cur_state: PeakArenaFinalsInfo = null;
    private player_list: PeakArenaPlayerListResult = null;
    private cur_idx: number = 0;
    private cur_stage: number = 0;
    onShown(args: [number, number]) {
        this.cur_idx = args[0]
        this.cur_stage = args[1]
        Promise.all([NetworkManager.request('peakarena/state', {}), NetworkManager.request('peakarena/finalsInfo', {})]).then(([data1, data2]) => {
            if (data1.state === 'finals') {
                this.cur_state = data1
                this.player_list = data2.result
                this.refRecord()
            }
        })
    }
    ref() {
        Promise.all([NetworkManager.request('peakarena/state', {}), NetworkManager.request('peakarena/finalsInfo', {})]).then(([data1, data2]) => {
            if (data1.state === 'finals') {
                this.cur_state = data1
                this.player_list = data2.result
                this.refRecord()
            }
        })
    }
    onHide() {
    }
    refRecord() {//竞猜记录
        let curGroup = this.player_list.filter(item => item.win >= this.cur_stage);
        let infos = [curGroup[this.cur_idx * 2], curGroup[this.cur_idx * 2 + 1]];
        this.historyList.forEach((item, idx) => { item.node.active = false });
        [0, 1, 2, 3, 4].forEach((value, idx) => {
            let leftWin = infos[0] ? BitTool.bitIs1(infos[0].subWin[this.cur_stage], idx) : false
            let rightWin = infos[1] ? BitTool.bitIs1(infos[1].subWin[this.cur_stage], idx) : false
            if (leftWin || rightWin) {
                if (!this.historyList[idx]) {
                    let item = cc.instantiate(this.peakArenaBetHistoryPrefab);
                    item.parent = this.recordContent;
                    this.historyList[idx] = item.getComponent(PeakArenaBetHistoryListItem)
                }
                this.historyList[idx].initInRecord([infos[0], infos[1]], { win: leftWin ? 'left' : 'right', stage: this.cur_stage, subStage: value });
                this.historyList[idx].node.active = true;
            }
        })
    }
}
