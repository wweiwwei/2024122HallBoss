import BaseWindow from "../../Framework/UI/BaseWindow";
import ExplorationItem, { ExplorationItemData } from "./ExplorationItem";
import NetworkManager from "../../DataManager/NetworkManager";
import UIListItem from "../../Framework/UI/UIListItem";
import UIScrollList from "../../Framework/UI/UIScrollList";
import ToastHelper from "../../Helper/ToastHelper";
import { Item } from "../../Entity/Item";
import { RadarResourceTbl } from "../../tblDataManager/RadarResourceTbl";
import GameDataManager from "../../DataManager/GameDataManager";
import { ItemDataHelper } from "../../DataManager/NewBossOrderManager";
import { CLICKLOCK, message } from "../../Framework/Decorator";

const { ccclass, menu, property } = cc._decorator;

@ccclass//探索
@menu("Window/ExplorationWindow")
export default class ExplorationWindow extends BaseWindow {

    @property(UIScrollList) ScrollView1: UIScrollList<ExplorationItem> = null
    @property(UIScrollList) ScrollView2: UIScrollList<ExplorationItem> = null

    private arrInfo = null
    onShown(args?: any[]) {
        this.arrInfo = args[0]
        this.refItem(this.arrInfo)
    }

    onHide() {

    }

    refItem(data: any) {

        let mapList: Map<number, ExplorationItemData> = new Map()
        let enemyList: Map<number, ExplorationItemData> = new Map()

        data.mapList.forEach(element => {
            element.resource.forEach((info) => {
                if (!mapList.get(element.playerId)) {
                    let eid = new ExplorationItemData()
                    eid.playerId = element.playerId
                    eid.itemInfo = info
                    eid.PlayerName = element.playerName
                    eid.playerIcon = element.playerIcon
                    eid.reward = []

                    mapList.set(element.playerId, eid)
                }

                let data = mapList.get(element.playerId)
                let tbl: RadarResourceTbl = GameDataManager.s_instance.getConfigPool().getRadarResourceTblById(info.id)
                let items = ItemDataHelper.formatItemsFromList(tbl.reward)
                items.forEach(element => {
                    data.reward.push(element)
                });
                mapList.set(element.playerId, data)
            })
        });

        data.enemyList.forEach(element => {
            element.resource.forEach((info) => {
                if (!enemyList.get(element.playerId)) {
                    let eid = new ExplorationItemData()
                    eid.playerId = element.playerId
                    eid.itemInfo = info
                    eid.PlayerName = element.playerName
                    eid.playerIcon = element.playerIcon
                    eid.reward = []

                    enemyList.set(element.playerId, eid)
                }
                let data = enemyList.get(element.playerId)
                let tbl: RadarResourceTbl = GameDataManager.s_instance.getConfigPool().getRadarResourceTblById(info.id)
                let items = ItemDataHelper.formatItemsFromList(tbl.reward)
                items.forEach(element => {
                    data.reward.push(element)
                });
                enemyList.set(element.playerId, data)
            })
        });

        // console.log("mapList =", mapList)

        let mapListArr: { data: ExplorationItemData }[] = []
        let enemyListArr: { data: ExplorationItemData }[] = []
        mapList.forEach((data) => {
            mapListArr.push({ data: data })
        })
        enemyList.forEach((data) => {
            enemyListArr.push({ data: data })
        })
        this.ScrollView1.setState(mapListArr)
        this.ScrollView2.setState(enemyListArr)
    }

    @CLICKLOCK(0.5)
    onRef() {
        NetworkManager.request("radar/refreshMapList", {}).then(res => {
            // if (res.errCode != 0)
            //     return
            // console.log("testdata1 =", res)
        })

        NetworkManager.request("radar/mapList", {}).then(res => {
            if (res.errCode != 0)
                return
            this.refItem(res)
            ToastHelper.showTip("刷新成功")
        })
    }

}