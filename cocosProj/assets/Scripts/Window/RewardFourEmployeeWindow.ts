import Icon from "../../Scripts/Components/UI/Icon";
import EmployeeManager from "../../Scripts/DataManager/EmployeeManager";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import PropertyManager from "../../Scripts/DataManager/PropertyManager";
import { CLICKLOCK } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import WindowName from "./WindowName";

const { ccclass, property } = cc._decorator;

@ccclass
export default class RewardFourEmployeeWindow extends BaseWindow {
    @property(cc.Node) iconNodes: cc.Node[] = [];
    @property(cc.Material) mats: cc.Material[] = [];    // 材质
    @property(cc.Node) getNodes: cc.Node[] = [];

    public rewardArr: number[] = [];
    public isGet: boolean = false; // 是否可以领取这个状态；
    public playGet: boolean = false;
    onShown(args?: any[]) {
        this.rewardArr = args[0]; // 奖励
        this.isGet = args[1];
        for (let i = 0; i < this.iconNodes.length; i++) {
            this.iconNodes[i].getComponent(Icon).init(this.rewardArr[i]);
            this.iconNodes[i].on(cc.Node.EventType.TOUCH_END, () => {
                EmployeeManager.s_instance.previewEmployee(this.rewardArr[i]);
            }, this)
        }

        if (this.isGet) {
            // 可以领取的时候加入监听
            this.getNodes.forEach((m, i) => {
                m.getComponent(cc.Sprite).setMaterial(0, this.mats[0]);
                m.on(cc.Node.EventType.TOUCH_END, () => {
                    if (this.playGet) return;
                    this.getEmployee(i);
                }, this)
            })
        } else {
            this.getNodes.forEach(m => {
                m.getComponent(cc.Sprite).setMaterial(0, this.mats[1]);
            })
        }

    }

    onHide() {

    }

    @CLICKLOCK(5)
    getEmployee(i) {
        console.log("i:", i);
        console.log("i:", this.rewardArr[i]);
        this.playGet = true;
        this.getNodes.forEach(m => {
            m.getComponent(cc.Sprite).setMaterial(0, this.mats[1]);
        })
        WindowHelper.s_instance.closeWnd(WindowName.RewardFourEmployeeWindow, () => {
            let data = PropertyManager.s_instance.get("RecruitingData");
            let tbl = GameDataManager.s_instance.getConfigPool().getRecruitMissionTblById(2003);
            data.GetCount.push(tbl.id);
            PropertyManager.s_instance.set("RecruitingData", data);
            EmployeeManager.s_instance.addEmployeeById(this.rewardArr[i], true);
        })
    }

}
