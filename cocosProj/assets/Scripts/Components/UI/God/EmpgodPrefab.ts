import EventName from "../../../Config/EventName";
import { EmployeeExp } from "../../../DataManager/EmployeeManager";
import GameDataManager from "../../../DataManager/GameDataManager";
import GodManager from "../../../DataManager/GodManager";
import { message } from "../../../Framework/Decorator";
import { Dispatcher } from "../../../Framework/Events/Dispatcher";
import BaseComp from "../../../Framework/UI/BaseComp";
import { EmployeeStatueSlotTbl } from "../../../tblDataManager/EmployeeStatueSlotTbl";
import { StatueItemTbl } from "../../../tblDataManager/StatueItemTbl";
import ArrayTool from "../../../Utils/ArrayTool";
import ChooseGod from "./ChooseGod";
import GodItem from "./GodItem";


const { ccclass, property } = cc._decorator;

@ccclass
export default class EmpgodPrefab extends BaseComp {
    @property(cc.Node) chooseName: cc.Node = null;
    @property(cc.Prefab) godPrefab: cc.Prefab = null;
    @property(cc.Node) godNode: cc.Node = null;

    @property(cc.Prefab) chooseGodPrefab: cc.Prefab = null;
    @property(cc.Node) chooseGodParent: cc.Node = null;

    @property(cc.Prefab) showGodPrefab: cc.Prefab = null;
    @property(cc.Node) showGodParent: cc.Node = null;

    private expData: EmployeeExp = null;
    private statueSlotTbl: EmployeeStatueSlotTbl[] = [];
    private statueItemTbl: StatueItemTbl[] = [];
    private isMoveChoose: boolean = false;

    init(expData: EmployeeExp,) {
        this.expData = expData;
        this.statueSlotTbl = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllEmployeeStatueSlotTbl());
        this.statueItemTbl = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllStatueItemTbl());
        this.isMoveChoose = false;
        let y = -cc.winSize.height / 2 - 300
        this.chooseName.position = cc.v2(0, y);
        this.chooseName.active = false;
        this.showUi();
    }

    @message(EventName.updateEmgod)
    showUi() {
        if (this.godNode.childrenCount == 0) {
            for (let i = 0; i < 6; i++) {
                let _god = cc.instantiate(this.godPrefab);
                _god.parent = this.godNode;
                _god.getComponent(GodItem).init(i, this.expData, this.statueSlotTbl);
            }
        } else {
            for (let i = 0; i < this.godNode.children.length; i++) {
                this.godNode.children[i].getComponent(GodItem).init(i, this.expData, this.statueSlotTbl);
            }
        }
        this.showGodTips();
    }

    @message(EventName.ShowStatueChoose)
    showChoose(godIndex: number) {
        let godData = this.expData.getGodList()[godIndex];
        console.log("godData：", godData);
        if (godData[0] == 0) {
            if (this.isMoveChoose) return;
            this.isMoveChoose = true;
            this.chooseName.active = true;
            this.chooseGodParent.removeAllChildren();
            this.updateChooseGodUi(godData);
            this.chooseName.opacity = 0;
            let y = -cc.winSize.height / 2 - 50
            this.chooseName.position = cc.v2(0, y);
            this.chooseName.scaleY = 1;
            cc.tween(this.chooseName)
                .call(() => {
                    this.chooseName.opacity = 255;
                })
                .to(0.2, { position: cc.v2(0, -650) }, { easing: 'sineInOut' })
                .call(() => {
                    this.isMoveChoose = false;
                })
                .start();
        }
    }
    @message(EventName.HideStatueChoose)
    hideChoose() {
        if (this.chooseName.active) {
            if (this.isMoveChoose) return;
            this.isMoveChoose = true;
            cc.tween(this.chooseName)
                .by(0.2, { y: -cc.winSize.height / 2 - 50 }, { easing: 'sineInOut' })
                .call(() => {
                    this.isMoveChoose = false;
                    this.chooseName.active = false;
                })
                .start();
        }
    }

    // 提示
    @message(EventName.ShowGodTips)
    showGodTips() {
        this.showGodParent.removeAllChildren();
        let godData = this.expData.getGodList();
        godData.forEach(m => {
            if (m[0] != 0) {
                let tipsNode = cc.instantiate(this.showGodPrefab);
                tipsNode.parent = this.showGodParent;
                let data = this.statueItemTbl.filter(_s => _s.id == m[0])[0];
                tipsNode.getChildByName("StatusDescription").getComponent(cc.Label).string = data.BuffDescription;
                tipsNode.getChildByName("number").getComponent(cc.Label).string = data.ValueType == 0 ? `+${data.BuffValue[m[1] - 1]}` : `+${data.BuffValue[m[1] - 1] / 100}%`;
            }
        })


    }

    updateChooseGodUi(godData) {
        let statuesData = GodManager.s_instance.get("StatueData"); // 全部神像数据

        let idArr = [];
        this.expData.getGodList().forEach(m => { if (m[0] != 0) idArr.push(m[0]) });
        for (let id in statuesData) {
            if (idArr.indexOf(Number(id)) != -1) continue;
            let indexes = Object.keys(statuesData[id]).sort(function (a, b) { return +b - +a; });
            for (let count = 0; count < indexes.length; count++) {
                if (GodManager.s_instance.getStatueDataCount(Number(id), Number(indexes[count])) > 0) {
                    let _cPerfab = cc.instantiate(this.chooseGodPrefab);
                    _cPerfab.parent = this.chooseGodParent;
                    _cPerfab.getComponent(ChooseGod).init(Number(id), Number(indexes[count]), GodManager.s_instance.getStatueDataCount(Number(id), Number(indexes[count])));
                }
            }
        }
    }
    onUninstallBtn() {
        this.expData.getGodList().forEach((godListData, idx) => {
            if (godListData[0] !== 0) {
                GodManager.s_instance.delEmpStatueData(godListData[0], godListData[1], this.expData.getUniqueId());
                this.expData.setGodList(idx, [0, 0]);
            }
        })
        Dispatcher.dispatchEvent(EventName.updateEmgod);
    }
}