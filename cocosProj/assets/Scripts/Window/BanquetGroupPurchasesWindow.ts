import GroupPurchasesItem from "../Components/UI/GroupPurchasesItem";
import GameActivity from "../Config/GameActivity";
import GameDataManager from "../DataManager/GameDataManager";
import BaseWindow from "../Framework/UI/BaseWindow";
import ArrayTool from "../Utils/ArrayTool";
import DateTool from "../Utils/DateTool";
import { BanquetTeamBuyTbl } from "../tblDataManager/BanquetTeamBuyTbl";

const { ccclass, property } = cc._decorator;

@ccclass
export default class BanquetGroupPurchasesWindow extends BaseWindow {

    @property(cc.Prefab) itemPrefab: cc.Prefab = null
    @property(cc.Node) content: cc.Node = null
    @property(cc.ToggleContainer) toggCont: cc.ToggleContainer = null
    @property(cc.ScrollView) scrollView: cc.ScrollView = null
    private tagTogg: number = 0
    private dayToIndex = [{ day: 1, index: 0 }, { day: 2, index: 1 }, { day: 3, index: 2 }]

    private day: number = 0
    onShown(args?: any[]) {
        this.creatorItem()
    }

    onHide() {

    }

    creatorItem() {
        let tbls: BanquetTeamBuyTbl[] = ArrayTool.ObjectToArray(
            GameDataManager.s_instance.getConfigPool().getAllBanquetTeamBuyTbl()
        );
        let tbl: BanquetTeamBuyTbl = null

        //遍历列表
        for (let i = 0; i < tbls.length; i++) {
            const element = tbls[i];
            if (Date.parse(element.OpenTime) < GameDataManager.s_instance.getPerformTime() &&
                Date.parse(element.EndTime) > GameDataManager.s_instance.getPerformTime()) {
                tbl = element
            }
        }
        if (!tbl) {
            let tblsReverse = tbls.reverse()
            let day: number = -1
            for (let i = 0; i < tblsReverse.length; i++) {
                const element: BanquetTeamBuyTbl = tblsReverse[i];
                if (day == -1)
                    day = element.Day
                if (GameDataManager.s_instance.getPerformTime() > Date.parse(element.EndTime)) {
                    let dti = this.dayToIndex.filter((data) => {
                        return data.day == element.Day
                    })
                    if (day != element.Day)
                        this.tagTogg = (this.dayToIndex[dti[0].index + 1].index ? this.dayToIndex[dti[0].index + 1].index : 0)
                    else
                        this.tagTogg = this.dayToIndex[dti[0].index].index
                    break
                }
                else {
                    this.tagTogg = 0
                }
                day = element.Day
            }
            this.toggCont.node.children[this.tagTogg].getComponent(cc.Toggle).isChecked = true
            this.onSwitchTag(null, this.tagTogg.toString())
            return
        }
        let dti = this.dayToIndex.filter((data) => {
            return data.day == tbl.Day
        })
        this.day = dti[0].day
        this.tagTogg = dti[0].index
        this.toggCont.node.children[this.tagTogg].getComponent(cc.Toggle).isChecked = true

        this.onSwitchTag(null, this.tagTogg.toString())
    }

    onSwitchTag(even: cc.Event, str: string) {
        this.scrollView.scrollToTop()
        this.tagTogg = Number(str)

        let tbls: BanquetTeamBuyTbl[] = ArrayTool.ObjectToArray(
            GameDataManager.s_instance.getConfigPool().getAllBanquetTeamBuyTbl()
        );

        this.content.children.forEach(element => {
            element.opacity = 0
        });

        let dti = this.dayToIndex.filter((data) => {
            return data.index == this.tagTogg
        })

        let dayTbls = tbls.filter((data) => { return data.Day == dti[0].day })
        dayTbls.forEach((element, index) => {
            if (!this.content.children[index]) {
                let node = cc.instantiate(this.itemPrefab)
                node.setParent(this.content)
            }
            this.content.children[index].opacity = 255
            let script = this.content.children[index].getComponent(GroupPurchasesItem)
            script.init({ tbl: element, isShowRemainingTime: false })
        });
    }
}
